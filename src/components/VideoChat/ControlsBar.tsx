import React from 'react';
import {
  Video,
  VideoOff,
  Square,
  Mic,
  MicOff,
  Settings,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  SkipForward
} from 'lucide-react';
import type { ConnectionStatus } from '../../types/chat';
import './ControlsBar.css';

export interface ControlsBarProps {
  connectionStatus: ConnectionStatus;
  isMuted: boolean;
  isVideoOff: boolean;
  onStart: () => void;
  onStop: () => void;
  onNext: () => void;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onOpenSettings: () => void;
  onOpenPrefs?: () => void;
  onFlipCamera?: () => void;
  onOpenAI?: () => void;
}

export const ControlsBar: React.FC<ControlsBarProps> = React.memo(({
  connectionStatus,
  isMuted,
  isVideoOff,
  onStart,
  onStop,
  onNext,
  onToggleMute,
  onToggleVideo,
  onOpenSettings,
  onOpenPrefs,
  onFlipCamera,
  onOpenAI
}) => {
  const isConnected = connectionStatus === 'connected';
  const isSearching = connectionStatus === 'searching' || connectionStatus === 'connecting';

  return (
    <div className="ow-controls-wrap" role="region" aria-label="Video call controls">
      <div className="ow-controls-bar">
        <button
          type="button"
          className={`ow-ctrl-btn ${isMuted ? 'is-danger' : ''}`}
          onClick={onToggleMute}
          title={isMuted ? 'Unmute microphone (M)' : 'Mute microphone (M)'}
          aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          aria-pressed={isMuted}
        >
          {isMuted ? <MicOff size={17} /> : <Mic size={17} />}
          <span className="ow-ctrl-label">{isMuted ? 'Unmute' : 'Mute'}</span>
        </button>

        <button
          type="button"
          className={`ow-ctrl-btn ${isVideoOff ? 'is-danger' : ''}`}
          onClick={onToggleVideo}
          title={isVideoOff ? 'Turn camera on (V)' : 'Turn camera off (V)'}
          aria-label={isVideoOff ? 'Turn camera on' : 'Turn camera off'}
          aria-pressed={isVideoOff}
        >
          {isVideoOff ? <VideoOff size={17} /> : <Video size={17} />}
          <span className="ow-ctrl-label">{isVideoOff ? 'Cam Off' : 'Cam'}</span>
        </button>

        {onFlipCamera && (
          <button
            type="button"
            className="ow-ctrl-btn"
            onClick={onFlipCamera}
            title="Switch front or back camera"
            aria-label="Switch camera"
          >
            <RotateCcw size={16} />
            <span className="ow-ctrl-label">Flip</span>
          </button>
        )}

        {onOpenAI && (
          <button
            type="button"
            className="ow-ctrl-btn ow-ctrl-optional-sm"
            onClick={onOpenAI}
            title="Icebreakers, mini-games & translations"
            aria-label="Open icebreakers and games"
          >
            <Sparkles size={16} />
            <span className="ow-ctrl-label">Sparks</span>
          </button>
        )}

        <button
          type="button"
          className="ow-ctrl-btn"
          onClick={() => (onOpenPrefs ? onOpenPrefs() : onOpenSettings())}
          title="Matching filters"
          aria-label="Matching filters"
        >
          <SlidersHorizontal size={16} />
          <span className="ow-ctrl-label">Filters</span>
        </button>

        <button
          type="button"
          className="ow-ctrl-btn ow-ctrl-desktop-only"
          onClick={onOpenSettings}
          title="Camera & microphone settings"
          aria-label="Device settings"
        >
          <Settings size={16} />
          <span className="ow-ctrl-label">Devices</span>
        </button>

        <div className="ow-ctrl-spacer" />

        {isConnected || isSearching ? (
          <>
            <button
              type="button"
              className="ow-ctrl-btn ow-ctrl-next"
              onClick={onNext}
              title="Skip immediately to next stranger"
              aria-label="Next stranger"
            >
              <SkipForward size={16} />
              <span className="ow-ctrl-label">Next</span>
            </button>
            <button
              type="button"
              className="ow-ctrl-btn is-stop"
              onClick={onStop}
              title="End chat"
              aria-label="End chat"
            >
              <Square size={13} fill="currentColor" />
              <span className="ow-ctrl-label">End</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            className="ow-ctrl-btn is-start"
            onClick={onStart}
            title="Start random video chat"
            aria-label="Start video chat"
          >
            <Video size={16} />
            <span className="ow-ctrl-label">Start</span>
          </button>
        )}
      </div>
    </div>
  );
});

ControlsBar.displayName = 'ControlsBar';
