import { useState, useCallback, useRef, useEffect } from 'react';
import type { UserSettings } from '../types/chat';
import { getMediaDevices, getLocalUserMedia } from '../services/webrtc';

export interface StartMediaResult {
  stream: MediaStream | null;
  error?: unknown;
}

export function useMedia() {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);

  // FIX: Store the current stream in a ref so stopMedia always has the latest
  // reference, avoiding the stale closure issue from depending on state.
  const streamRef = useRef<MediaStream | null>(null);

  // Keep ref in sync with state
  useEffect(() => {
    streamRef.current = localStream;
  }, [localStream]);

  const startMedia = useCallback(async (settings?: UserSettings): Promise<StartMediaResult> => {
    try {
      const stream = await getLocalUserMedia(settings?.videoDeviceId, settings?.audioDeviceId);
      streamRef.current = stream;
      setLocalStream(stream);
      setIsMuted(false);
      setIsVideoOff(false);
      return { stream };
    } catch (err) {
      console.warn('[media] startMedia unavailable:', err instanceof Error ? err.message : String(err));
      return { stream: null, error: err };
    }
  }, []);

  const stopMedia = useCallback(() => {
    // Use ref to always access the current stream, not the closure-captured one
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach(t => { try { t.stop(); } catch {} });
    }
    streamRef.current = null;
    setLocalStream(null);
    setIsMuted(false);
    setIsVideoOff(false);
  }, []); // no dependencies needed — uses ref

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

    const newFacing = facingMode === 'user' ? 'environment' : 'user';
    let newStream: MediaStream;
    try {
      newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: newFacing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
    } catch {
      try {
        newStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: newFacing },
          audio: false,
        });
      } catch (err) {
        console.error('[media] flipCamera error:', err);
        return;
      }
    }
    const newVideoTrack = newStream.getVideoTracks()[0];
    if (!newVideoTrack) return;
    newVideoTrack.enabled = currentTrack.enabled;
    stream.removeTrack(currentTrack);
    currentTrack.stop();
    stream.addTrack(newVideoTrack);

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
    if (!(err instanceof DOMException)) return 'Camera error. Please check your device permissions or switch to Text Chat.';
    switch (err.name) {
      case 'NotFoundError': return 'No camera or microphone found. Connect a device and try again, or switch to Text Chat.';
      case 'OverconstrainedError': return 'Selected camera settings are not supported by your device.';
      case 'NotReadableError': return 'Camera is currently in use by another app. Close other apps using the camera and try again.';
      case 'AbortError': return 'Camera request was interrupted. Please try again.';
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
