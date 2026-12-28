function buildIceServers(): RTCIceServer[] {
  const servers: RTCIceServer[] = [];
  const customTurnUrl = (import.meta.env?.VITE_TURN_URL as string | undefined)?.trim();
  const customTurnUser = (import.meta.env?.VITE_TURN_USERNAME as string | undefined)?.trim();
  const customTurnCred = (import.meta.env?.VITE_TURN_CREDENTIAL as string | undefined)?.trim();

  if (customTurnUrl) {
    const urls = customTurnUrl.split(',').map(u => u.trim()).filter(Boolean);
    if (urls.length > 0) {
      servers.push({
        urls,
        ...(customTurnUser ? { username: customTurnUser } : {}),
        ...(customTurnCred ? { credential: customTurnCred } : {}),
      });
    }
  }

  servers.push(
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
    { urls: 'stun:global.stun.twilio.com:3478' },
    { urls: 'stun:stun.cloudflare.com:3478' },
    { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turns:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
  );

  return servers;
}

const ICE_SERVERS: RTCConfiguration = {
  iceServers: buildIceServers(),
  iceCandidatePoolSize: 10,
};

export type SignalSender = {
  sendOffer: (offer: RTCSessionDescriptionInit) => Promise<void>;
  sendAnswer: (answer: RTCSessionDescriptionInit) => Promise<void>;
  sendIceCandidate: (candidate: RTCIceCandidateInit) => Promise<void>;
};

export type ConnectionQuality = 'good' | 'fair' | 'poor' | 'reconnecting';

export type ConnectionCallbacks = {
  onRemoteStream: (stream: MediaStream) => void;
  onConnectionStateChange: (state: RTCPeerConnectionState) => void;
  onQualityChange?: (quality: ConnectionQuality) => void;
  isInitiator?: boolean;
};

// Queue and deduplicate ICE candidates until remote description is set
const pendingIceCandidatesMap = new WeakMap<RTCPeerConnection, RTCIceCandidateInit[]>();
const processedCandidateKeysMap = new WeakMap<RTCPeerConnection, Set<string>>();

const RECONNECT_GRACE_MS = 4500;
const STATS_POLL_MS = 4000;
const MAX_ICE_RESTARTS = 2;

export class PeerConnectionManager {
  private pc: RTCPeerConnection | null = null;
  private remoteStream: MediaStream | null = null;
  private disconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private statsTimer: ReturnType<typeof setInterval> | null = null;
  private iceRestartCount = 0;

  private clearTimers(): void {
    if (this.disconnectTimer) {
      clearTimeout(this.disconnectTimer);
      this.disconnectTimer = null;
    }
    if (this.statsTimer) {
      clearInterval(this.statsTimer);
      this.statsTimer = null;
    }
  }

  private async attemptIceRestart(
    pc: RTCPeerConnection,
    signalSender: SignalSender,
    callbacks: ConnectionCallbacks
  ): Promise<void> {
    if (pc !== this.pc || pc.signalingState === 'closed') return;
    callbacks.onQualityChange?.('reconnecting');
    if (!callbacks.isInitiator || this.iceRestartCount >= MAX_ICE_RESTARTS) return;
    if (pc.signalingState !== 'stable') return;
    this.iceRestartCount += 1;
    try {
      const offer = await pc.createOffer({ iceRestart: true });
      await pc.setLocalDescription(offer);
      if (pc.localDescription) {
        await signalSender.sendOffer(pc.localDescription);
      }
    } catch (err) {
      console.warn('[webrtc] ICE restart offer failed:', err);
    }
  }

  private startStatsMonitor(pc: RTCPeerConnection, callbacks: ConnectionCallbacks): void {
    if (this.statsTimer) clearInterval(this.statsTimer);
    if (!callbacks.onQualityChange) return;
    this.statsTimer = setInterval(async () => {
      if (pc !== this.pc || pc.connectionState !== 'connected') return;
      try {
        const stats = await pc.getStats();
        let rttMs: number | null = null;
        stats.forEach((report) => {
          if (report.type === 'candidate-pair' && report.state === 'succeeded' && typeof report.currentRoundTripTime === 'number') {
            rttMs = report.currentRoundTripTime * 1000;
          }
        });
        if (rttMs !== null) {
          const quality: ConnectionQuality = rttMs < 180 ? 'good' : rttMs < 420 ? 'fair' : 'poor';
          callbacks.onQualityChange?.(quality);
        }
      } catch {
        // Ignore transient getStats errors
      }
    }, STATS_POLL_MS);
  }

  create(signalSender: SignalSender, callbacks: ConnectionCallbacks): RTCPeerConnection {
    this.close();
    this.iceRestartCount = 0;

    const pc = new RTCPeerConnection(ICE_SERVERS);
    this.pc = pc;

    pendingIceCandidatesMap.set(pc, []);
    processedCandidateKeysMap.set(pc, new Set());

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        signalSender.sendIceCandidate(event.candidate.toJSON());
      }
    };

    this.remoteStream = new MediaStream();

    pc.ontrack = (event) => {
      if (pc !== this.pc) return;
      if (event.streams && event.streams[0]) {
        const incoming = event.streams[0];
        if (!this.remoteStream) {
          this.remoteStream = incoming;
        } else {
          incoming.getTracks().forEach((t) => {
            if (!this.remoteStream!.getTracks().some(existing => existing.id === t.id)) {
              this.remoteStream!.addTrack(t);
            }
          });
        }
      } else {
        if (!this.remoteStream) {
          this.remoteStream = new MediaStream();
        }
        if (!this.remoteStream.getTracks().some(existing => existing.id === event.track.id)) {
          this.remoteStream.addTrack(event.track);
        }
      }
      callbacks.onRemoteStream(this.remoteStream);
    };

    pc.onconnectionstatechange = () => {
      if (pc !== this.pc) return;
      const state = pc.connectionState;

      if (state === 'connected') {
        if (this.disconnectTimer) {
          clearTimeout(this.disconnectTimer);
          this.disconnectTimer = null;
        }
        this.iceRestartCount = 0;
        callbacks.onQualityChange?.('good');
        callbacks.onConnectionStateChange('connected');
        this.startStatsMonitor(pc, callbacks);
        return;
      }

      if (state === 'disconnected') {
        // Grace period for mobile Wi-Fi <-> 4G/5G handoffs before ending call
        callbacks.onQualityChange?.('reconnecting');
        void this.attemptIceRestart(pc, signalSender, callbacks);
        if (!this.disconnectTimer) {
          this.disconnectTimer = setTimeout(() => {
            this.disconnectTimer = null;
            if (pc === this.pc && (pc.connectionState === 'disconnected' || pc.connectionState === 'failed')) {
              callbacks.onConnectionStateChange('failed');
            }
          }, RECONNECT_GRACE_MS);
        }
        return;
      }

      if (state === 'failed') {
        if (this.iceRestartCount < MAX_ICE_RESTARTS && callbacks.isInitiator) {
          void this.attemptIceRestart(pc, signalSender, callbacks);
          if (!this.disconnectTimer) {
            this.disconnectTimer = setTimeout(() => {
              this.disconnectTimer = null;
              if (pc === this.pc && pc.connectionState !== 'connected') {
                callbacks.onConnectionStateChange('failed');
              }
            }, RECONNECT_GRACE_MS);
          }
          return;
        }
        this.clearTimers();
        callbacks.onConnectionStateChange('failed');
        return;
      }

      callbacks.onConnectionStateChange(state);
    };

    pc.oniceconnectionstatechange = () => {
      if (pc !== this.pc) return;
      if (pc.iceConnectionState === 'failed') {
        void this.attemptIceRestart(pc, signalSender, callbacks);
      } else if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
        if (this.disconnectTimer) {
          clearTimeout(this.disconnectTimer);
          this.disconnectTimer = null;
        }
        this.iceRestartCount = 0;
        callbacks.onQualityChange?.('good');
        callbacks.onConnectionStateChange('connected');
        this.startStatsMonitor(pc, callbacks);
      }
    };

    return pc;
  }

  get(): RTCPeerConnection | null {
    return this.pc;
  }

  getVideoSender(): RTCRtpSender | null {
    if (!this.pc) return null;
    return this.pc.getSenders().find(s => s.track?.kind === 'video') || null;
  }

  getAudioSender(): RTCRtpSender | null {
    if (!this.pc) return null;
    return this.pc.getSenders().find(s => s.track?.kind === 'audio') || null;
  }

  close(): void {
    this.clearTimers();
    if (this.pc) {
      this.pc.onicecandidate = null;
      this.pc.ontrack = null;
      this.pc.onconnectionstatechange = null;
      this.pc.oniceconnectionstatechange = null;
      pendingIceCandidatesMap.delete(this.pc);
      processedCandidateKeysMap.delete(this.pc);
      try { this.pc.getTransceivers().forEach(t => { try { t.stop(); } catch {} }); } catch {}
      try { this.pc.getSenders().forEach(s => { try { s.replaceTrack(null); } catch {} }); } catch {}
      try { this.pc.close(); } catch {}
      this.pc = null;
    }
    this.remoteStream = null;
  }
}

// Shared helpers
export async function addLocalTracks(pc: RTCPeerConnection, stream: MediaStream): Promise<void> {
  stream.getTracks().forEach(track => pc.addTrack(track, stream));
}

export async function createOffer(pc: RTCPeerConnection): Promise<RTCSessionDescriptionInit> {
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  return pc.localDescription!;
}

async function flushPendingIceCandidates(pc: RTCPeerConnection): Promise<void> {
  const pending = pendingIceCandidatesMap.get(pc) || [];
  pendingIceCandidatesMap.set(pc, []);
  for (const candidate of pending) {
    try {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (e) {
      console.warn('[webrtc] Error flushing ICE candidate:', e);
    }
  }
}

export async function handleOffer(
  pc: RTCPeerConnection,
  offer: RTCSessionDescriptionInit
): Promise<RTCSessionDescriptionInit> {
  if (pc.signalingState === 'closed') {
    throw new Error('Peer connection is closed');
  }
  if (pc.signalingState === 'have-local-offer') {
    // Polite glare resolution: roll back local offer before applying remote offer
    try {
      await pc.setLocalDescription({ type: 'rollback' });
    } catch {
      // Ignore if browser rejects rollback and proceed
    }
  } else if (pc.signalingState !== 'stable') {
    console.warn('[webrtc] handleOffer ignored, current signaling state:', pc.signalingState);
    return pc.localDescription!;
  }
  await pc.setRemoteDescription(new RTCSessionDescription(offer));
  await flushPendingIceCandidates(pc);
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  return pc.localDescription!;
}

export async function handleAnswer(pc: RTCPeerConnection, answer: RTCSessionDescriptionInit): Promise<void> {
  if (pc.signalingState !== 'have-local-offer') {
    console.warn('[webrtc] handleAnswer ignored, current signaling state:', pc.signalingState);
    return;
  }
  await pc.setRemoteDescription(new RTCSessionDescription(answer));
  await flushPendingIceCandidates(pc);
}

export async function handleIceCandidate(pc: RTCPeerConnection, candidate: RTCIceCandidateInit): Promise<void> {
  if (pc.signalingState === 'closed') return;

  const key = `${candidate.candidate}_${candidate.sdpMid}_${candidate.sdpMLineIndex}`;
  const processed = processedCandidateKeysMap.get(pc) || new Set();
  if (processed.has(key)) return;
  processed.add(key);
  processedCandidateKeysMap.set(pc, processed);

  if (!pc.remoteDescription || !pc.remoteDescription.type) {
    const pending = pendingIceCandidatesMap.get(pc) || [];
    pending.push(candidate);
    pendingIceCandidatesMap.set(pc, pending);
    return;
  }

  try {
    await pc.addIceCandidate(new RTCIceCandidate(candidate));
  } catch (e) {
    console.warn('[webrtc] addIceCandidate error:', e);
  }
}

export function stopMediaStream(stream: MediaStream | null): void {
  if (stream) {
    stream.getTracks().forEach(track => { try { track.stop(); } catch {} });
  }
}

function isPermissionError(err: unknown): boolean {
  const name = err instanceof DOMException ? err.name : '';
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    name === 'SecurityError' ||
    msg.includes('permission denied') ||
    msg.includes('permission dismissed')
  );
}

function isBusyOrInterruptedError(err: unknown): boolean {
  const name = err instanceof DOMException ? err.name : '';
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    name === 'NotReadableError' ||
    name === 'TrackStartError' ||
    name === 'AbortError' ||
    msg.includes('could not start video source') ||
    msg.includes('device in use')
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function getLocalUserMedia(
  videoDeviceId?: string,
  audioDeviceId?: string,
  audioOnly = false
): Promise<MediaStream> {
  const isPortrait = typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

  const videoConstraints: MediaTrackConstraints | false = audioOnly
    ? false
    : videoDeviceId
      ? { deviceId: { exact: videoDeviceId } }
      : {
          facingMode: 'user',
          width: { ideal: isPortrait ? 720 : 1280 },
          height: { ideal: isPortrait ? 1280 : 720 },
          aspectRatio: { ideal: isPortrait ? 9 / 16 : 16 / 9 },
          frameRate: { ideal: 30 },
        };

  const audioConstraints: MediaTrackConstraints | boolean = audioDeviceId
    ? { deviceId: { exact: audioDeviceId } }
    : { echoCancellation: true, noiseSuppression: true, autoGainControl: true };

  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    const err = new DOMException('Camera is not supported in this browser or context.', 'NotSupportedError');
    throw err;
  }

  const attempts: MediaStreamConstraints[] = [
    { video: videoConstraints, audio: audioConstraints },
  ];

  // If specific deviceIds or ideal constraints fail, fall back cleanly
  if (videoDeviceId || audioDeviceId || !audioOnly) {
    attempts.push({
      video: audioOnly ? false : { facingMode: 'user' },
      audio: true,
    });
    attempts.push({
      video: !audioOnly,
      audio: true,
    });
  }

  // Allow video-only fallback when microphone is locked/missing so video calls still work
  if (!audioOnly) {
    attempts.push({ video: true, audio: false });
  }

  let lastErr: unknown = null;

  for (let i = 0; i < attempts.length; i++) {
    try {
      return await navigator.mediaDevices.getUserMedia(attempts[i]);
    } catch (err) {
      lastErr = err;
      if (isPermissionError(err)) {
        throw err;
      }
      // Give hardware camera a brief moment to release if it reported busy/interrupted
      if (isBusyOrInterruptedError(err)) {
        await sleep(i === 0 ? 450 : 300);
      }
    }
  }

  // One final retry with bare constraints after a longer release pause
  if (isBusyOrInterruptedError(lastErr)) {
    await sleep(600);
    try {
      return await navigator.mediaDevices.getUserMedia({ video: !audioOnly, audio: true });
    } catch (retryErr) {
      lastErr = retryErr;
    }
    if (!audioOnly) {
      try {
        return await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } catch {
        // Keep lastErr
      }
    }
  }

  console.warn('[webrtc] Could not get media stream:', lastErr);
  throw lastErr;
}

export async function getMediaDevices(): Promise<MediaDeviceInfo[]> {
  try {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    return await navigator.mediaDevices.enumerateDevices();
  } catch {
    return [];
  }
}
