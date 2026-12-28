import { useState, useCallback, useRef, useEffect } from 'react';
import type { UserSettings } from '../types/chat';
import { getMediaDevices, getLocalUserMedia } from '../services/webrtc';

export interface StartMediaResult {
  stream: MediaStream | null;
  error?: unknown;
}

export interface StartMediaOptions {
  forceRestart?: boolean;
}

function isStreamLive(stream: MediaStream | null): boolean {
  if (!stream) return false;
  const videoTracks = stream.getVideoTracks();
  return videoTracks.length > 0 && videoTracks.some(t => t.readyState === 'live');
}

function matchesDeviceId(track: MediaStreamTrack | undefined, desiredId?: string): boolean {
  if (!desiredId) return true;
  if (!track) return false;
  const settings = track.getSettings?.();
  return !settings?.deviceId || settings.deviceId === desiredId;
}

export function useMedia() {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);

  const streamRef = useRef<MediaStream | null>(null);
  const inFlightRef = useRef<Promise<StartMediaResult> | null>(null);
  const activeDevicesRef = useRef<{ videoDeviceId?: string; audioDeviceId?: string }>({});
  const isMountedRef = useRef(true);

  useEffect(() => {
    streamRef.current = localStream;
  }, [localStream]);

  const stopMedia = useCallback(() => {
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach(t => { try { t.stop(); } catch {} });
    }
    streamRef.current = null;
    activeDevicesRef.current = {};
    if (isMountedRef.current) {
      setLocalStream(null);
      setIsMuted(false);
      setIsVideoOff(false);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      const stream = streamRef.current;
      if (stream) {
        stream.getTracks().forEach(t => { try { t.stop(); } catch {} });
      }
      streamRef.current = null;
    };
  }, []);

  const startMedia = useCallback(async (
    settings?: UserSettings,
    options?: StartMediaOptions
  ): Promise<StartMediaResult> => {
    const forceRestart = Boolean(options?.forceRestart);
    const desiredVideo = settings?.videoDeviceId || undefined;
    const desiredAudio = settings?.audioDeviceId || undefined;

    // Reuse existing live stream on Next / reconnect to avoid NotReadableError self-locks
    const existing = streamRef.current;
    if (!forceRestart && existing && isStreamLive(existing)) {
      const videoTrack = existing.getVideoTracks()[0];
      const audioTrack = existing.getAudioTracks()[0];
      const sameVideo = desiredVideo === activeDevicesRef.current.videoDeviceId || matchesDeviceId(videoTrack, desiredVideo);
      const sameAudio = desiredAudio === activeDevicesRef.current.audioDeviceId || matchesDeviceId(audioTrack, desiredAudio);
      if (sameVideo && sameAudio) {
        return { stream: existing };
      }
    }

    // Serialize overlapping requests (e.g., rapid double-taps or concurrent invite/offer handling)
    if (inFlightRef.current) {
      return inFlightRef.current;
    }

    const requestPromise = (async (): Promise<StartMediaResult> => {
      // Stop any stale/conflicting stream owned by this hook BEFORE opening a new one
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => { try { t.stop(); } catch {} });
        streamRef.current = null;
        if (isMountedRef.current) setLocalStream(null);
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      try {
        const stream = await getLocalUserMedia(desiredVideo, desiredAudio);
        if (!isMountedRef.current) {
          stream.getTracks().forEach(t => { try { t.stop(); } catch {} });
          return { stream: null };
        }
        streamRef.current = stream;
        activeDevicesRef.current = { videoDeviceId: desiredVideo, audioDeviceId: desiredAudio };
        setLocalStream(stream);
        setIsMuted(false);
        setIsVideoOff(false);
        return { stream };
      } catch (err) {
        console.warn('[media] startMedia unavailable:', err instanceof Error ? err.message : String(err));
        return { stream: null, error: err };
      } finally {
        inFlightRef.current = null;
      }
    })();

    inFlightRef.current = requestPromise;
    return requestPromise;
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const next = !prev;
      const stream = streamRef.current;
      if (stream) {
        stream.getAudioTracks().forEach(t => { t.enabled = !next; });
      }
      return next;
    });
  }, []);

  const toggleVideo = useCallback(() => {
    setIsVideoOff(prev => {
      const next = !prev;
      const stream = streamRef.current;
      if (stream) {
        stream.getVideoTracks().forEach(t => { t.enabled = !next; });
      }
      return next;
    });
  }, []);

  const flipCamera = useCallback(async (onNewTrack?: (track: MediaStreamTrack) => void) => {
    const stream = streamRef.current;
    const currentTrack = stream?.getVideoTracks()[0];
    if (!currentTrack || !stream) return;

    const prevEnabled = currentTrack.enabled;
    const newFacing: 'user' | 'environment' = facingMode === 'user' ? 'environment' : 'user';
    let newStream: MediaStream | null = null;

    const acquire = async (facing: 'user' | 'environment'): Promise<MediaStream> => {
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch {
        return await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing },
          audio: false,
        });
      }
    };

    try {
      newStream = await acquire(newFacing);
    } catch (err) {
      // Mobile browsers often lock the camera until the current facing track is stopped
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotReadableError' || name === 'TrackStartError') {
        stream.removeTrack(currentTrack);
        currentTrack.stop();
        await new Promise(resolve => setTimeout(resolve, 250));
        try {
          newStream = await acquire(newFacing);
        } catch {
          try {
            newStream = await acquire(facingMode);
          } catch (restoreErr) {
            console.error('[media] flipCamera restore error:', restoreErr);
            return;
          }
        }
      } else {
        console.error('[media] flipCamera error:', err);
        return;
      }
    }

    const newVideoTrack = newStream.getVideoTracks()[0];
    if (!newVideoTrack) return;
    newVideoTrack.enabled = prevEnabled;

    if (stream.getVideoTracks().includes(currentTrack)) {
      stream.removeTrack(currentTrack);
      currentTrack.stop();
    }
    stream.addTrack(newVideoTrack);
    activeDevicesRef.current = { ...activeDevicesRef.current, videoDeviceId: undefined };

    onNewTrack?.(newVideoTrack);
    setFacingMode(newFacing);
  }, [facingMode]);

  const loadDevices = useCallback(async () => {
    const list = await getMediaDevices();
    setDevices(list);
  }, []);

  const handleError = useCallback((err: unknown): string => {
    const rawMsg = err instanceof Error ? err.message.toLowerCase() : '';
    const name = err instanceof DOMException ? err.name : '';

    if (
      name === 'NotAllowedError' ||
      name === 'PermissionDeniedError' ||
      rawMsg.includes('permission denied') ||
      rawMsg.includes('permission dismissed')
    ) {
      return 'Camera and microphone access was blocked. Allow camera permission in your browser settings (or the address bar lock icon), then try again — or switch to Text Chat.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError' || rawMsg.includes('could not start video source')) {
      return 'Your camera is busy in another tab or app (like Zoom, WhatsApp, or Meet). Close it and tap Try Again, or switch to Text Chat.';
    }
    if (!(err instanceof DOMException)) return 'Camera error. Please check your device permissions or switch to Text Chat.';
    switch (err.name) {
      case 'NotFoundError': return 'No camera or microphone found. Connect a device and try again, or switch to Text Chat.';
      case 'OverconstrainedError': return 'Selected camera settings are not supported by your device.';
      case 'AbortError': return 'Camera request was interrupted. Tap Try Again to reconnect.';
      case 'NotSupportedError': return 'Camera is not supported in this browser or context (requires HTTPS).';
      case 'SecurityError': return 'Camera access is blocked for security reasons. Try opening this app directly over HTTPS.';
      default: return `Camera error (${err.name}). Please try again or switch to Text Chat.`;
    }
  }, []);

  return {
    localStream, isMuted, isVideoOff, facingMode, devices,
    startMedia, stopMedia, toggleMute, toggleVideo, flipCamera, loadDevices, handleError,
  };
}
