import React, { useState, useEffect, useRef } from 'react';
import { X, Video, Mic, Volume2, Globe, Users, Tag, VolumeX, CameraOff } from 'lucide-react';
import { UserSettings } from '../../types/chat';
import { getMediaDevices } from '../../services/webrtc';
import { lockBodyScroll } from '../../lib/scrollLock';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSaveSettings: (s: UserSettings) => void;
  activeStream?: MediaStream | null;
}

const GENDER_OPTIONS = [
  { id: 'all', label: 'Everyone' },
  { id: 'male', label: 'Male' },
  { id: 'female', label: 'Female' },
  { id: 'couples', label: 'Couples' },
];

const REGION_OPTIONS = [
  { id: 'global', label: 'Global' },
  { id: 'na', label: 'North America' },
  { id: 'eu', label: 'Europe' },
  { id: 'asia', label: 'Asia' },
  { id: 'latam', label: 'Latin America' },
];

const POPULAR_INTERESTS = ['gaming', 'music', 'anime', 'movies', 'coding', 'travel', 'cricket', 'tech'];

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSaveSettings, activeStream }) => {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [videoDeviceId, setVideoDeviceId] = useState(settings.videoDeviceId || '');
  const [audioDeviceId, setAudioDeviceId] = useState(settings.audioDeviceId || '');
  const [preferredGender, setPreferredGender] = useState(settings.preferredGender || 'all');
  const [country, setCountry] = useState(settings.country || 'global');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(settings.interests || []);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled !== false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const previewStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      getMediaDevices().then(setDevices);
      setVideoDeviceId(settings.videoDeviceId || '');
      setAudioDeviceId(settings.audioDeviceId || '');
      setPreferredGender(settings.preferredGender || 'all');
      setCountry(settings.country || 'global');
      setSelectedInterests(settings.interests || []);
      setSoundEnabled(settings.soundEnabled !== false);
      setPreviewError(null);
    }
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    let ownsStream = false;
    setPreviewError(null);

    const attachAudioMeter = (stream: MediaStream) => {
      const audioTrack = stream.getAudioTracks()[0];
      if (!audioTrack) return;
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        audioContextRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateMeter = () => {
          if (!isMounted) return;
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
          const avg = sum / dataArray.length;
          setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
          animFrameRef.current = requestAnimationFrame(updateMeter);
        };
        updateMeter();
      } catch {
        // Optional audio level meter
      }
    };

    const cleanup = () => {
      isMounted = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
      if (ownsStream && previewStreamRef.current) {
        previewStreamRef.current.getTracks().forEach(t => { try { t.stop(); } catch {} });
      }
      previewStreamRef.current = null;
      setAudioLevel(0);
    };

    const matchesActiveVideo = !videoDeviceId || videoDeviceId === (settings.videoDeviceId || '');
    const matchesActiveAudio = !audioDeviceId || audioDeviceId === (settings.audioDeviceId || '');
    const activeIsLive = Boolean(activeStream && activeStream.getVideoTracks().some(t => t.readyState === 'live'));

    // Reuse active call stream so Settings never double-opens or locks the camera hardware
    if (activeStream && activeIsLive && matchesActiveVideo && matchesActiveAudio) {
      ownsStream = false;
      previewStreamRef.current = activeStream;
      if (previewVideoRef.current) {
        previewVideoRef.current.srcObject = activeStream;
        previewVideoRef.current.play().catch(() => {});
      }
      getMediaDevices().then(list => {
        if (isMounted) setDevices(list);
      });
      attachAudioMeter(activeStream);
      return cleanup;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setPreviewError('Camera preview is not supported in this browser.');
      return cleanup;
    }

    const constraints: MediaStreamConstraints = {
      video: videoDeviceId ? { deviceId: { exact: videoDeviceId } } : { facingMode: 'user' },
      audio: audioDeviceId ? { deviceId: { exact: audioDeviceId } } : true,
    };

    ownsStream = true;
    navigator.mediaDevices.getUserMedia(constraints)
      .then(stream => {
        if (!isMounted) {
          stream.getTracks().forEach(t => { try { t.stop(); } catch {} });
          return;
        }
        previewStreamRef.current = stream;
        if (previewVideoRef.current) {
          previewVideoRef.current.srcObject = stream;
          previewVideoRef.current.play().catch(() => {});
        }
        getMediaDevices().then(list => {
          if (isMounted) setDevices(list);
        });
        attachAudioMeter(stream);
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotReadableError' || name === 'TrackStartError') {
          setPreviewError('Camera is currently busy in another app or tab. Close it to preview.');
        } else {
          setPreviewError('Allow camera & microphone access to preview your devices.');
        }
      });

    return cleanup;
  }, [isOpen, videoDeviceId, audioDeviceId, activeStream, settings.videoDeviceId, settings.audioDeviceId]);

  useEffect(() => {
    if (!isOpen) return;
    return lockBodyScroll();
  }, [isOpen]);

  if (!isOpen) return null;

  const videoDevices = devices.filter(d => d.kind === 'videoinput');
  const audioDevices = devices.filter(d => d.kind === 'audioinput');

  const toggleInterest = (topic: string) => {
    setSelectedInterests(prev =>
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  const handleSave = () => {
    onSaveSettings({
      ...settings,
      videoDeviceId: videoDeviceId || undefined,
      audioDeviceId: audioDeviceId || undefined,
      preferredGender: preferredGender === 'all' ? undefined : preferredGender,
      country: country === 'global' ? undefined : country,
      interests: selectedInterests,
      soundEnabled
    });
    onClose();
  };

  return (
    <div className="sm-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Device settings">
      <div className="sm-card" onClick={e => e.stopPropagation()}>
        <div className="sm-header">
          <h3>Devices &amp; Match Settings</h3>
          <button type="button" className="sm-close-btn" onClick={onClose} aria-label="Close settings">
            <X size={20} />
          </button>
        </div>

        <div className="sm-body">
          {/* Camera & Mic Preview */}
          <div className="sm-preview">
            {previewError ? (
              <div className="sm-preview-error">
                <CameraOff size={28} />
                <p>{previewError}</p>
              </div>
            ) : (
              <>
                <video ref={previewVideoRef} autoPlay playsInline muted className="sm-preview-video" />
                <span className="sm-preview-label">Live camera preview</span>
              </>
            )}
          </div>

          {/* Device Pickers */}
          <div className="sm-group">
            <label htmlFor="sm-cam-select"><Video size={16} /> Camera</label>
            <select id="sm-cam-select" value={videoDeviceId} onChange={e => setVideoDeviceId(e.target.value)}>
              <option value="">Default camera</option>
              {videoDevices.map((d, i) => (
                <option key={d.deviceId || i} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>
              ))}
            </select>
          </div>

          <div className="sm-group">
            <label htmlFor="sm-mic-select"><Mic size={16} /> Microphone</label>
            <select id="sm-mic-select" value={audioDeviceId} onChange={e => setAudioDeviceId(e.target.value)}>
              <option value="">Default microphone</option>
              {audioDevices.map((d, i) => (
                <option key={d.deviceId || i} value={d.deviceId}>{d.label || `Microphone ${i + 1}`}</option>
              ))}
            </select>

            <div className="sm-meter-row">
              <Volume2 size={15} className="sm-meter-icon" />
              <div className="sm-meter-track">
                <div className="sm-meter-fill" style={{ width: `${audioLevel}%` }} />
              </div>
              <span className="sm-meter-val tabular-nums">{audioLevel}%</span>
            </div>
          </div>

          {/* Sound Toggle */}
          <div className="sm-toggle-row">
            <label htmlFor="sm-sound-btn">
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>Match chimes &amp; sound effects</span>
            </label>
            <button
              id="sm-sound-btn"
              type="button"
              className={`sm-switch ${soundEnabled ? 'is-on' : ''}`}
              onClick={() => setSoundEnabled(prev => !prev)}
              aria-pressed={soundEnabled}
              aria-label="Toggle sound effects"
            >
              <span className="sm-switch-thumb" />
            </button>
          </div>

          {/* Quick Filters */}
          <div className="sm-group">
            <label><Users size={16} /> Preferred gender</label>
            <div className="sm-btn-grid">
              {GENDER_OPTIONS.map(g => (
                <button
                  key={g.id}
                  type="button"
                  className={`sm-choice-btn ${preferredGender === g.id ? 'selected' : ''}`}
                  onClick={() => setPreferredGender(g.id)}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sm-group">
            <label><Globe size={16} /> Region</label>
            <div className="sm-btn-grid">
              {REGION_OPTIONS.map(r => (
                <button
                  key={r.id}
                  type="button"
                  className={`sm-choice-btn ${country === r.id ? 'selected' : ''}`}
                  onClick={() => setCountry(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sm-group">
            <label><Tag size={16} /> Interests</label>
            <div className="sm-tags-wrap">
              {POPULAR_INTERESTS.map(topic => (
                <button
                  key={topic}
                  type="button"
                  className={`sm-tag-btn ${selectedInterests.includes(topic) ? 'selected' : ''}`}
                  onClick={() => toggleInterest(topic)}
                >
                  #{topic}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sm-footer">
          <button type="button" className="sm-btn-cancel" onClick={onClose}>Cancel</button>
          <button type="button" className="sm-btn-save" onClick={handleSave}>Save Settings</button>
        </div>
      </div>

      <style>{`
        .sm-overlay { position: fixed; inset: 0; background: rgba(2, 6, 23, 0.65); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: max(1rem, var(--safe-top)) max(1rem, var(--safe-right)) max(1rem, var(--safe-bottom)) max(1rem, var(--safe-left)); overscroll-behavior: contain; }
        .sm-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-xl); width: 100%; max-width: 500px; max-height: 88dvh; display: flex; flex-direction: column; overflow: hidden; box-shadow: var(--shadow-xl); color: var(--text-primary); }
        .sm-header { display: flex; align-items: center; justify-content: space-between; padding: 1.1rem 1.25rem; border-bottom: 1px solid var(--border-color); background: var(--bg-surface-secondary); flex-shrink: 0; }
        .sm-header h3 { font-size: 1.05rem; font-weight: 700; margin: 0; color: var(--text-primary); }
        .sm-close-btn { width: 38px; height: 38px; border-radius: var(--radius-md); color: var(--text-secondary); display: inline-flex; align-items: center; justify-content: center; }
        .sm-close-btn:hover { background: var(--border-color); color: var(--text-primary); }
        .sm-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; -webkit-overflow-scrolling: touch; padding: 1.25rem; display: flex; flex-direction: column; gap: 1.1rem; }

        .sm-preview { position: relative; width: 100%; aspect-ratio: 16 / 9; max-height: 210px; border-radius: var(--radius-lg); overflow: hidden; background: var(--bg-video-frame); border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: center; }
        .sm-preview-video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); }
        .sm-preview-label { position: absolute; bottom: 8px; left: 10px; background: rgba(2, 6, 23, 0.72); color: #F8FAFC; font-size: 0.75rem; font-weight: 600; padding: 3px 8px; border-radius: var(--radius-sm); }
        .sm-preview-error { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 1.25rem; text-align: center; color: #CBD5E1; font-size: 0.85rem; }

        .sm-group { display: flex; flex-direction: column; gap: 0.45rem; }
        .sm-group label { display: flex; align-items: center; gap: 0.45rem; font-weight: 600; font-size: 0.88rem; color: var(--text-primary); }
        .sm-group select { width: 100%; min-height: 44px; padding: 0 0.85rem; border: 1px solid var(--border-color-input); border-radius: var(--radius-md); background: var(--bg-primary); color: var(--text-primary); font-size: 0.92rem; }

        .sm-meter-row { display: flex; align-items: center; gap: 0.5rem; margin-top: 0.2rem; }
        .sm-meter-icon { color: var(--brand-blue); flex-shrink: 0; }
        .sm-meter-track { flex: 1; height: 8px; background: var(--bg-surface-secondary); border-radius: 999px; overflow: hidden; border: 1px solid var(--border-color); }
        .sm-meter-fill { height: 100%; background: var(--status-green); transition: width 0.06s ease; }
        .sm-meter-val { font-size: 0.76rem; font-weight: 600; color: var(--text-muted); width: 34px; text-align: right; }

        .sm-toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.65rem 0; border-top: 1px solid var(--border-color); border-bottom: 1px solid var(--border-color); }
        .sm-toggle-row label { display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; font-weight: 600; color: var(--text-primary); cursor: pointer; }
        .sm-switch { width: 46px; height: 26px; border-radius: 999px; background: var(--border-color-input); padding: 3px; position: relative; transition: background-color 0.16s ease; flex-shrink: 0; }
        .sm-switch.is-on { background: var(--brand-blue); }
        .sm-switch-thumb { display: block; width: 20px; height: 20px; border-radius: 50%; background: #FFFFFF; transition: transform 0.16s ease; transform: translateX(0); }
        .sm-switch.is-on .sm-switch-thumb { transform: translateX(20px); }

        .sm-btn-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 0.45rem; }
        .sm-choice-btn { min-height: 40px; padding: 0.4rem 0.65rem; border-radius: var(--radius-md); background: var(--bg-surface-secondary); border: 1px solid var(--border-color); color: var(--text-secondary); font-size: 0.82rem; font-weight: 600; }
        .sm-choice-btn.selected { background: var(--brand-blue); border-color: var(--brand-blue); color: #FFFFFF; }

        .sm-tags-wrap { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .sm-tag-btn { min-height: 36px; padding: 0.3rem 0.7rem; border-radius: var(--radius-sm); background: var(--bg-surface-secondary); border: 1px solid var(--border-color); color: var(--text-secondary); font-size: 0.82rem; font-weight: 600; }
        .sm-tag-btn.selected { background: var(--brand-blue-light); border-color: var(--brand-blue); color: var(--brand-blue); }

        .sm-footer { display: flex; justify-content: flex-end; gap: 0.6rem; padding: 0.9rem 1.25rem calc(0.9rem + var(--safe-bottom)); border-top: 1px solid var(--border-color); background: var(--bg-surface-secondary); flex-shrink: 0; }
        .sm-btn-cancel, .sm-btn-save { min-height: 44px; padding: 0.6rem 1.2rem; border-radius: var(--radius-md); font-size: 0.92rem; font-weight: 700; }
        .sm-btn-cancel { background: var(--bg-surface); border: 1px solid var(--border-color); color: var(--text-primary); }
        .sm-btn-save { background: var(--brand-blue); color: #FFFFFF; }
        .sm-btn-save:hover { background: var(--brand-blue-hover); }

        @media (max-width: 540px) {
          .sm-overlay { align-items: flex-end; padding: 0; }
          .sm-card { border-radius: var(--radius-xl) var(--radius-xl) 0 0; max-height: 90dvh; }
          .sm-footer { flex-direction: column-reverse; }
          .sm-btn-cancel, .sm-btn-save { width: 100%; }
        }
      `}</style>
    </div>
  );
};
