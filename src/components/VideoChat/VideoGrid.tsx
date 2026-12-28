import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  CameraOff,
  MicOff,
  Flag,
  Video,
  PictureInPicture2,
  SkipForward,
  Eye,
  EyeOff,
  UserPlus,
  Check,
  Heart,
  Hand,
  Smile,
  ThumbsUp,
  Flame,
  Sparkles,
  MoreHorizontal,
  Wifi,
  WifiOff,
  Volume2,
  type LucideIcon
} from 'lucide-react';
import type { ConnectionStatus, LiveReactionType, PartnerProfile } from '../../types/chat';
import type { ConnectionQuality } from '../../services/webrtc';
import { MatchRoulette } from './MatchRoulette';
import { SpinningGlobe } from './SpinningGlobe';
import './VideoGrid.css';

export interface VideoGridProps {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  connectionStatus: ConnectionStatus;
  isMuted: boolean;
  isVideoOff: boolean;
  facingMode?: 'user' | 'environment';
  partnerProfile?: PartnerProfile | null;
  searchStep?: number;
  onFlipCamera?: () => void;
  onReportStranger?: () => void;
  onOpenSafety?: () => void;
  onOpenPrefs?: () => void;
  onNext?: () => void;
  onStart?: () => void;
  mediaError?: string | null;
  onSwitchToText?: () => void;
  isBlurred?: boolean;
  onToggleBlur?: () => void;
  onAddFriend?: () => void;
  isFriend?: boolean;
  onSendReaction?: (reaction: LiveReactionType) => void;
  incomingReaction?: { id: number; type: LiveReactionType } | null;
  adultRoom?: boolean;
  connectionQuality?: ConnectionQuality | null;
  onBrowseLounge?: () => void;
}

const REACTION_PARTICLES = [
  { left: '12%', delay: '0ms', scale: 0.9, drift: '-14px' },
  { left: '24%', delay: '90ms', scale: 1.15, drift: '18px' },
  { left: '36%', delay: '40ms', scale: 0.85, drift: '-10px' },
  { left: '50%', delay: '140ms', scale: 1.35, drift: '8px' },
  { left: '62%', delay: '60ms', scale: 1.0, drift: '-16px' },
  { left: '74%', delay: '120ms', scale: 1.2, drift: '14px' },
  { left: '84%', delay: '20ms', scale: 0.95, drift: '-12px' },
  { left: '44%', delay: '180ms', scale: 1.1, drift: '20px' },
];

const REACTION_COLORS: Record<LiveReactionType, string> = {
  heart: '#F43F5E',
  fire: '#F97316',
  wave: '#38BDF8',
  laugh: '#FBBF24',
  clap: '#34D399',
  sparkles: '#A78BFA',
};

const REACTION_ITEMS: Array<{ type: LiveReactionType; label: string; icon: LucideIcon }> = [
  { type: 'heart', label: 'Send heart', icon: Heart },
  { type: 'fire', label: 'Fire', icon: Flame },
  { type: 'wave', label: 'Wave', icon: Hand },
  { type: 'laugh', label: 'Smile', icon: Smile },
  { type: 'clap', label: 'Thumbs up', icon: ThumbsUp },
  { type: 'sparkles', label: 'Sparkles', icon: Sparkles },
];

function formatDuration(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getFlag(code: string): string {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0))
  );
}

export const VideoGrid: React.FC<VideoGridProps> = React.memo(({
  localStream,
  remoteStream,
  connectionStatus,
  isMuted,
  isVideoOff,
  facingMode = 'user',
  partnerProfile,
  searchStep = 0,
  onFlipCamera,
  onReportStranger,
  onOpenPrefs,
  onNext,
  onStart,
  mediaError,
  onSwitchToText,
  isBlurred = false,
  onToggleBlur,
  onAddFriend,
  isFriend = false,
  onSendReaction,
  incomingReaction,
  adultRoom = false,
  connectionQuality = null,
  onBrowseLounge
}) => {
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPiPActive, setIsPiPActive] = useState(false);
  const [isSwapped, setIsSwapped] = useState(false);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [reactionsOpen, setReactionsOpen] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [showMatchReveal, setShowMatchReveal] = useState(false);
  const [safetyBlurSec, setSafetyBlurSec] = useState(0);
  const [audioAutoplayBlocked, setAudioAutoplayBlocked] = useState(false);
  const prevConnectedRef = useRef(false);

  const isConnected = connectionStatus === 'connected';
  const isSearching = connectionStatus === 'searching' || connectionStatus === 'connecting';
  const isDisconnected = connectionStatus === 'disconnected' || connectionStatus === 'timed-out';
  const canPiP = typeof document !== 'undefined' && 'pictureInPictureEnabled' in document && document.pictureInPictureEnabled;

  // Trigger brief celebratory country lock-on reveal + optional 3s safety blur when match connects
  useEffect(() => {
    if (isConnected && !prevConnectedRef.current) {
      setShowMatchReveal(true);
      const timer = window.setTimeout(() => setShowMatchReveal(false), 1750);
      prevConnectedRef.current = true;
      if (!isBlurred) {
        setSafetyBlurSec(3);
      }
      return () => window.clearTimeout(timer);
    }
    if (!isConnected) {
      setShowMatchReveal(false);
      setSafetyBlurSec(0);
      prevConnectedRef.current = false;
    }
  }, [isConnected, isBlurred]);

  // Auto-reveal safety shield after 3 seconds
  useEffect(() => {
    if (safetyBlurSec <= 0) return;
    const t = window.setTimeout(() => setSafetyBlurSec(s => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [safetyBlurSec]);

  // Live Chamet-style call timer while connected & reset mobile popovers/swap on disconnect
  useEffect(() => {
    if (!isConnected) {
      setCallSeconds(0);
      setIsSwapped(false);
      setMobileMoreOpen(false);
      setReactionsOpen(false);
      return;
    }
    const id = window.setInterval(() => setCallSeconds(s => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isConnected]);

  // Close mobile overflow menu or reaction tray when tapping anywhere outside
  useEffect(() => {
    if (!mobileMoreOpen && !reactionsOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (mobileMoreOpen && !target?.closest('.ow-tile-more-wrap')) {
        setMobileMoreOpen(false);
      }
      if (reactionsOpen && !target?.closest('.ow-reaction-bar')) {
        setReactionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [mobileMoreOpen, reactionsOpen]);

  // Attach remote stream safely with audio always ON (handles iOS/Safari autoplay policy)
  useEffect(() => {
    const el = remoteVideoRef.current;
    if (!el) return;
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    if (el.srcObject !== remoteStream) {
      el.srcObject = remoteStream;
    }
    if (!remoteStream) {
      setAudioAutoplayBlocked(false);
      return;
    }

    const tryPlayWithSound = () => {
      el.muted = false;
      el.volume = 1;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setAudioAutoplayBlocked(false))
          .catch(() => {
            // Browser blocked unmuted autoplay: keep video live and prompt tap to enable sound
            el.muted = true;
            setAudioAutoplayBlocked(true);
            el.play().catch(() => {});
          });
      }
    };

    tryPlayWithSound();
    el.addEventListener('loadedmetadata', tryPlayWithSound);
    el.addEventListener('canplay', tryPlayWithSound);
    return () => {
      el.removeEventListener('loadedmetadata', tryPlayWithSound);
      el.removeEventListener('canplay', tryPlayWithSound);
    };
  }, [remoteStream, isConnected]);

  // Auto-unlock remote audio on next user gesture if browser blocked initial unmuted autoplay
  useEffect(() => {
    if (!audioAutoplayBlocked || !remoteStream) return;
    const unlockRemoteAudio = () => {
      const el = remoteVideoRef.current;
      if (!el) return;
      el.muted = false;
      el.volume = 1;
      el.play()
        .then(() => setAudioAutoplayBlocked(false))
        .catch(() => {});
    };
    window.addEventListener('pointerdown', unlockRemoteAudio, { passive: true, once: true });
    window.addEventListener('keydown', unlockRemoteAudio, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockRemoteAudio);
      window.removeEventListener('keydown', unlockRemoteAudio);
    };
  }, [audioAutoplayBlocked, remoteStream]);

  // Attach local stream safely (always muted locally to prevent mic echo)
  useEffect(() => {
    const el = localVideoRef.current;
    if (!el) return;
    el.muted = true;
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    if (el.srcObject !== localStream) {
      el.srcObject = localStream;
    }
    if (!localStream) return;
    const tryPlay = () => {
      el.play().catch(() => {});
    };
    tryPlay();
    el.addEventListener('loadedmetadata', tryPlay);
    return () => {
      el.removeEventListener('loadedmetadata', tryPlay);
    };
  }, [localStream]);

  // Sync fullscreen state when exited via Esc or OS gesture
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Track PiP state
  useEffect(() => {
    const el = remoteVideoRef.current;
    if (!el) return;
    const onEnter = () => setIsPiPActive(true);
    const onLeave = () => setIsPiPActive(false);
    el.addEventListener('enterpictureinpicture', onEnter);
    el.addEventListener('leavepictureinpicture', onLeave);
    return () => {
      el.removeEventListener('enterpictureinpicture', onEnter);
      el.removeEventListener('leavepictureinpicture', onLeave);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const togglePiP = useCallback(async () => {
    const el = remoteVideoRef.current;
    if (!el || !remoteStream) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if ('requestPictureInPicture' in el) {
        await el.requestPictureInPicture();
      }
    } catch {
      // Ignore unsupported PiP errors
    }
  }, [remoteStream]);

  // Touch swipe-left to skip to next stranger on phones & tablets
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea, .ow-tile-more-menu')) {
      touchStartXRef.current = null;
      touchStartYRef.current = null;
      return;
    }
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const dx = e.touches[0].clientX - touchStartXRef.current;
    const dy = e.touches[0].clientY - touchStartYRef.current;
    if (Math.abs(dx) > Math.abs(dy) && dx < 0) {
      setSwipeOffset(Math.max(-96, dx * 0.6));
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (swipeOffset < -58 && (isConnected || isSearching) && onNext) {
      onNext();
    }
    setSwipeOffset(0);
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  }, [swipeOffset, isConnected, isSearching, onNext]);

  const handleTouchCancel = useCallback(() => {
    setSwipeOffset(0);
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  }, []);

  const partnerName = partnerProfile?.displayName || 'Stranger';
  const partnerLabel = partnerProfile?.country
    ? `${partnerName} · ${getFlag(partnerProfile.country)} ${partnerProfile.country}`
    : partnerName;

  return (
    <div
      className={`ow-stage ${isSwapped ? 'is-swapped' : ''}`}
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
    >
      {/* Remote / Stranger Video */}
      <div
        className="ow-video-tile ow-remote-tile"
        style={swipeOffset < 0 ? { transform: `translateX(${swipeOffset}px)` } : undefined}
        onClick={() => isSwapped && setIsSwapped(false)}
      >
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className={`ow-video-el ${remoteStream && isConnected ? 'is-visible' : ''} ${(isBlurred || safetyBlurSec > 0) && isConnected ? 'is-blurred' : ''}`}
          aria-label="Stranger video feed"
        />

        {isConnected && remoteStream && (isBlurred || safetyBlurSec > 0) && (
          <div className="ow-blur-shield">
            <EyeOff size={28} />
            <p className="ow-state-title">
              {isBlurred ? 'MatchBlur is active' : `Safety preview · revealing in ${safetyBlurSec}s`}
            </p>
            <p className="ow-state-sub">
              {isBlurred
                ? 'Tap below when you are comfortable revealing video'
                : 'Auto-blur protects the first 3 seconds of every new match'}
            </p>
            {safetyBlurSec > 0 && !isBlurred && (
              <div className="ow-safety-progress" aria-hidden="true">
                <span key={safetyBlurSec} className="ow-safety-progress-fill" />
              </div>
            )}
            <button
              type="button"
              className="ow-state-action"
              onClick={(e) => {
                e.stopPropagation();
                if (safetyBlurSec > 0 && !isBlurred) {
                  setSafetyBlurSec(0);
                } else {
                  onToggleBlur?.();
                }
              }}
            >
              <Eye size={15} />
              <span>{isBlurred ? 'Reveal Video' : 'Reveal Now'}</span>
            </button>
          </div>
        )}

        {connectionQuality === 'reconnecting' && isConnected && (
          <div className="ow-reconnect-banner" role="status" aria-live="polite">
            <WifiOff size={15} />
            <span>Reconnecting video...</span>
          </div>
        )}

        {audioAutoplayBlocked && isConnected && remoteStream && (
          <button
            type="button"
            className="ow-unmute-prompt"
            onClick={(e) => {
              e.stopPropagation();
              const el = remoteVideoRef.current;
              if (!el) return;
              el.muted = false;
              el.volume = 1;
              el.play().then(() => setAudioAutoplayBlocked(false)).catch(() => {});
            }}
            aria-label="Enable call sound"
          >
            <Volume2 size={16} />
            <span>Tap for sound</span>
          </button>
        )}

        {incomingReaction && isConnected && (() => {
          const match = REACTION_ITEMS.find(r => r.type === incomingReaction.type);
          if (!match) return null;
          const Icon = match.icon;
          const color = REACTION_COLORS[incomingReaction.type];
          return (
            <div key={incomingReaction.id} className="ow-reaction-burst-stage" aria-hidden="true">
              <span className="ow-reaction-flash" style={{ '--rx-color': color } as React.CSSProperties} />
              {REACTION_PARTICLES.map((p, idx) => (
                <span
                  key={idx}
                  className="ow-reaction-particle"
                  style={{
                    left: p.left,
                    animationDelay: p.delay,
                    '--rx-color': color,
                    '--rx-scale': String(p.scale),
                    '--rx-drift': p.drift,
                  } as React.CSSProperties}
                >
                  <Icon size={24} fill="currentColor" fillOpacity={0.28} />
                </span>
              ))}
            </div>
          );
        })()}

        {showMatchReveal && isConnected && (
          <div className="ow-match-reveal-overlay">
            <MatchRoulette
              phase="matched"
              partnerProfile={partnerProfile}
              onDismiss={() => setShowMatchReveal(false)}
            />
          </div>
        )}

        {(!remoteStream || !isConnected) && (
          <div className="ow-video-overlay-state ow-overlay-full">
            {mediaError ? (
              <>
                <CameraOff size={32} className="ow-state-icon" />
                <p className="ow-state-title">Camera access needed</p>
                <p className="ow-state-sub">{mediaError}</p>
                <div className="ow-state-actions-row">
                  {onStart && (
                    <button type="button" className="ow-state-action" onClick={onStart}>
                      Try Again
                    </button>
                  )}
                  {onSwitchToText && (
                    <button type="button" className="ow-state-action ow-state-action-secondary" onClick={onSwitchToText}>
                      Switch to Text Chat
                    </button>
                  )}
                </div>
              </>
            ) : isSearching ? (
              <MatchRoulette
                phase={connectionStatus === 'connecting' ? 'connecting' : 'searching'}
                searchStep={searchStep}
                onOpenPrefs={onOpenPrefs}
                onBrowseLounge={onBrowseLounge}
                onSwitchToText={onSwitchToText}
              />
            ) : isDisconnected ? (
              <>
                <p className="ow-state-title">Stranger disconnected</p>
                {onStart && (
                  <button type="button" className="ow-state-action" onClick={onStart}>
                    <SkipForward size={15} />
                    <span>Find New Match</span>
                  </button>
                )}
              </>
            ) : (
              <>
                <SpinningGlobe size="lg" mood="idle" />
                <p className="ow-state-title">Ready to meet someone new?</p>
                <p className="ow-state-sub">Spin the globe to connect instantly</p>
                {onStart && (
                  <button type="button" className="ow-state-action" onClick={onStart}>
                    <Video size={15} />
                    <span>Start Video Chat</span>
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Swipe skip cue on mobile */}
        {swipeOffset < -24 && (
          <div className="ow-swipe-cue">
            <SkipForward size={18} />
            <span>{swipeOffset < -58 ? 'Release for Next' : 'Swipe to skip'}</span>
          </div>
        )}

        {/* Top Bar Overlay on Remote Video */}
        <div className="ow-tile-top-bar">
          <div className="ow-tile-label-group">
            <span className="ow-tile-label">
              {isConnected ? partnerLabel : adultRoom ? '18+ Room' : 'Omeagle'}
            </span>
            {isConnected && (
              <span className="ow-call-timer tabular-nums" aria-label="Call duration">
                {formatDuration(callSeconds)}
              </span>
            )}
            {isConnected && (connectionQuality === 'fair' || connectionQuality === 'poor') && (
              <span
                className={`ow-quality-chip is-${connectionQuality}`}
                title={connectionQuality === 'poor' ? 'Weak connection' : 'Fair connection'}
                aria-label={connectionQuality === 'poor' ? 'Weak connection' : 'Fair connection'}
              >
                <Wifi size={12} />
              </span>
            )}
            {adultRoom && isConnected && (
              <span className="ow-room-tag">18+</span>
            )}
          </div>

          <div className="ow-tile-actions">
            {onAddFriend && isConnected && (
              <button
                type="button"
                className={`ow-tile-icon-btn ${isFriend ? 'is-active' : ''}`}
                onClick={(e) => { e.stopPropagation(); onAddFriend(); }}
                title={isFriend ? 'Saved in Friends' : 'Add friend'}
                aria-label={isFriend ? 'Saved in Friends' : 'Add friend'}
                disabled={isFriend}
              >
                {isFriend ? <Check size={16} /> : <UserPlus size={16} />}
              </button>
            )}
            {onToggleBlur && isConnected && remoteStream && (
              <button
                type="button"
                className={`ow-tile-icon-btn ${isBlurred ? 'is-active' : ''}`}
                onClick={(e) => { e.stopPropagation(); onToggleBlur(); }}
                title={isBlurred ? 'Reveal video (MatchBlur off)' : 'Blur video (MatchBlur on)'}
                aria-label={isBlurred ? 'Reveal video' : 'Blur video'}
              >
                {isBlurred ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
            )}
            {/* Desktop secondary actions directly accessible */}
            <div className="ow-tile-secondary-desktop">
              {onReportStranger && isConnected && (
                <button
                  type="button"
                  className="ow-tile-icon-btn ow-danger-btn"
                  onClick={(e) => { e.stopPropagation(); onReportStranger(); }}
                  title="Report stranger"
                  aria-label="Report stranger"
                >
                  <Flag size={16} />
                </button>
              )}
              {canPiP && isConnected && remoteStream && (
                <button
                  type="button"
                  className={`ow-tile-icon-btn ${isPiPActive ? 'is-active' : ''}`}
                  onClick={(e) => { e.stopPropagation(); togglePiP(); }}
                  title="Picture-in-Picture"
                  aria-label="Toggle Picture-in-Picture"
                >
                  <PictureInPicture2 size={16} />
                </button>
              )}
              <button
                type="button"
                className="ow-tile-icon-btn"
                onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            </div>

            {/* Compact overflow menu on narrow screens */}
            <div className="ow-tile-more-wrap">
              <button
                type="button"
                className={`ow-tile-icon-btn ${mobileMoreOpen ? 'is-active' : ''}`}
                onClick={(e) => { e.stopPropagation(); setMobileMoreOpen(prev => !prev); }}
                title="More video controls"
                aria-label="More video controls"
                aria-expanded={mobileMoreOpen}
              >
                <MoreHorizontal size={17} />
              </button>
              {mobileMoreOpen && (
                <div className="ow-tile-more-menu" onClick={(e) => e.stopPropagation()}>
                  {canPiP && isConnected && remoteStream && (
                    <button
                      type="button"
                      className="ow-tile-more-item"
                      onClick={() => { togglePiP(); setMobileMoreOpen(false); }}
                    >
                      <PictureInPicture2 size={15} />
                      <span>Picture-in-Picture</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="ow-tile-more-item"
                    onClick={() => { toggleFullscreen(); setMobileMoreOpen(false); }}
                  >
                    {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                    <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
                  </button>
                  {onReportStranger && isConnected && (
                    <button
                      type="button"
                      className="ow-tile-more-item is-danger"
                      onClick={() => { onReportStranger(); setMobileMoreOpen(false); }}
                    >
                      <Flag size={15} />
                      <span>Report Stranger</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {onSendReaction && isConnected && (
          <div className={`ow-reaction-bar ${reactionsOpen ? 'is-open' : ''}`} aria-label="Quick reactions">
            <div className="ow-reaction-items">
              {REACTION_ITEMS.map(({ type, label, icon: Icon }) => (
                <button
                  key={type}
                  type="button"
                  className="ow-reaction-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSendReaction(type);
                    setReactionsOpen(false);
                  }}
                  title={label}
                  aria-label={label}
                >
                  <Icon size={16} />
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`ow-reaction-btn ow-reaction-toggle ${reactionsOpen ? 'is-active' : ''}`}
              onClick={(e) => { e.stopPropagation(); setReactionsOpen(prev => !prev); }}
              title="Reactions"
              aria-label="Toggle reactions"
              aria-expanded={reactionsOpen}
            >
              <Smile size={17} />
            </button>
          </div>
        )}

        <span className="ow-stage-watermark" aria-hidden="true">
          <img src="/omeagle-mark.svg" alt="" className="ow-watermark-mark" width="14" height="14" />
          <span>Omeagle</span>
        </span>
      </div>

      {/* Local / Your Camera Feed (PiP corner on mobile, balanced stacked card on desktop) */}
      <div
        className="ow-video-tile ow-local-tile"
        onClick={() => setIsSwapped(prev => !prev)}
        title="Tap to swap camera size"
      >
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className={`ow-video-el ${localStream && !isVideoOff ? 'is-visible' : ''} ${facingMode === 'user' ? 'is-mirrored' : ''}`}
          aria-label="Your camera feed"
        />

        {(!localStream || isVideoOff) && (
          <div className="ow-video-overlay-state is-compact">
            <CameraOff size={24} className="ow-state-icon" />
            <span className="ow-state-sub">{localStream ? 'Camera off' : 'No camera preview'}</span>
          </div>
        )}

        <div className="ow-tile-top-bar is-compact">
          <span className="ow-tile-label">You</span>
          {isMuted && (
            <span className="ow-muted-badge" aria-label="Microphone muted">
              <MicOff size={12} />
              <span>Muted</span>
            </span>
          )}
        </div>

        {onFlipCamera && localStream && !isVideoOff && (
          <button
            type="button"
            className="ow-local-flip-btn"
            onClick={(e) => { e.stopPropagation(); onFlipCamera(); }}
            title="Switch front or back camera"
            aria-label="Switch camera"
          >
            <RotateCcw size={15} />
          </button>
        )}
      </div>
    </div>
  );
});

VideoGrid.displayName = 'VideoGrid';
