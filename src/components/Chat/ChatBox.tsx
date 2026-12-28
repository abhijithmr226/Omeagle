import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Flag,
  Sparkles,
  Download,
  SlidersHorizontal,
  Send,
  Gamepad2
} from 'lucide-react';
import type { ChatMessage, ConnectionStatus, MiniGameEvent, MiniGameType, PartnerProfile } from '../../types/chat';
import { trackSendMessage } from '../../services/gtm';
import { MatchRoulette } from '../VideoChat/MatchRoulette';
import { MiniGameCard, type MiniGameState } from './MiniGameCard';
import './ChatBox.css';

function getFlag(code: string): string {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0))
  );
}

const QUICK_ICEBREAKERS = [
  'Hey! Where are you from?',
  'Chai or coffee?',
  'Any good movie recommendations?',
  'What are you up to today?'
];

interface ChatBoxProps {
  messages: ChatMessage[];
  connectionStatus: ConnectionStatus;
  onSendMessage: (text: string) => void;
  onNext: () => void;
  onStart: () => void;
  mode: 'video' | 'text';
  isOverlay?: boolean;
  isStrangerTyping?: boolean;
  onTyping?: () => void;
  onStopTyping?: () => void;
  partnerProfile?: PartnerProfile | null;
  onOpenPreferences?: () => void;
  onOpenAI?: () => void;
  onReportStranger?: () => void;
  disableGlobalEsc?: boolean;
  searchStep?: number;
  onBrowseLounge?: () => void;
  miniGameState?: MiniGameState;
  miniGamePickerOpen?: boolean;
  onToggleMiniGamePicker?: () => void;
  onStartMiniGame?: (game: MiniGameType) => void;
  onAcceptMiniGame?: (game: MiniGameType) => void;
  onMiniGameEvent?: (event: MiniGameEvent) => void;
  onMiniGameLocalMove?: (event: MiniGameEvent) => void;
  onCloseMiniGame?: () => void;
}

const MAX_MSG = 2000;

export const ChatBox: React.FC<ChatBoxProps> = ({
  messages,
  connectionStatus,
  onSendMessage,
  onNext,
  onStart,
  mode,
  isOverlay = false,
  isStrangerTyping = false,
  onTyping,
  onStopTyping,
  partnerProfile,
  onOpenPreferences,
  onOpenAI,
  onReportStranger,
  disableGlobalEsc = false,
  searchStep = 0,
  onBrowseLounge,
  miniGameState,
  miniGamePickerOpen = false,
  onToggleMiniGamePicker,
  onStartMiniGame,
  onAcceptMiniGame,
  onMiniGameEvent,
  onMiniGameLocalMove,
  onCloseMiniGame
}) => {
  const [inputText, setInputText] = useState('');
  const [stopState, setStopState] = useState<'stop' | 'really' | 'new'>('new');

  const transcriptRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingSentRef = useRef(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isConnected = connectionStatus === 'connected';
  const isSearching = connectionStatus === 'searching' || connectionStatus === 'connecting';
  const isDisconnected = connectionStatus === 'disconnected' || connectionStatus === 'timed-out' || connectionStatus === 'idle';
  const hasUserMessages = messages.some(m => m.sender === 'you' || m.sender === 'stranger');

  useEffect(() => {
    setStopState(isConnected ? 'stop' : 'new');
  }, [isConnected, connectionStatus]);

  const handleTranscriptScroll = useCallback(() => {
    const el = transcriptRef.current;
    if (!el) return;
    isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 96;
  }, []);

  // Scroll only the message transcript (never the outer window) and respect manual scroll-up
  useEffect(() => {
    const el = transcriptRef.current;
    if (!el) return;
    const last = messages[messages.length - 1];
    const shouldForce = last?.sender === 'you' || messages.length <= 1;
    if (shouldForce || isNearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isStrangerTyping, miniGamePickerOpen, miniGameState?.activeGame, miniGameState?.incomingInvite]);

  // Global Escape key shortcut (ignored when a modal is open)
  useEffect(() => {
    if (disableGlobalEsc) return;
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag === 'select' || tag === 'textarea') return;

      if (isConnected) {
        if (stopState === 'stop') {
          setStopState('really');
        } else {
          setStopState('new');
          onNext();
        }
      } else if (isSearching) {
        onNext();
      } else if (isDisconnected) {
        onStart();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isConnected, isSearching, isDisconnected, stopState, disableGlobalEsc, onNext, onStart]);

  // Auto-focus input on desktop when connected (avoid popping soft keyboard unexpectedly on mobile)
  useEffect(() => {
    if (isConnected && window.innerWidth >= 1025 && !isOverlay) {
      inputRef.current?.focus();
    }
  }, [isConnected, isOverlay]);

  useEffect(() => () => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  }, []);

  const handleSkipBtnClick = () => {
    if (isConnected) {
      if (stopState === 'stop') {
        setStopState('really');
      } else {
        setStopState('new');
        onNext();
      }
    } else if (isDisconnected) {
      onStart();
    } else if (isSearching) {
      onNext();
    }
  };

  const handleSendText = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || !isConnected) return;
    onSendMessage(trimmed);
    trackSendMessage(mode);
    setInputText('');
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (typingSentRef.current) {
      typingSentRef.current = false;
      onStopTyping?.();
    }
  }, [isConnected, onSendMessage, onStopTyping, mode]);

  const handleSend = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    handleSendText(inputText);
  }, [handleSendText, inputText]);

  const handleInputChange = useCallback((value: string) => {
    if (value.length > MAX_MSG) return;
    setInputText(value);
    if (isConnected && onTyping) {
      if (!value.trim()) {
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        if (typingSentRef.current) {
          typingSentRef.current = false;
          onStopTyping?.();
        }
        return;
      }
      if (!typingSentRef.current) {
        typingSentRef.current = true;
        onTyping();
      }
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        typingSentRef.current = false;
        onStopTyping?.();
      }, 2200);
    }
  }, [onTyping, onStopTyping, isConnected]);

  const handleSaveLog = () => {
    const transcript = messages
      .map(m => (m.sender === 'system' ? `[${m.text}]` : `${m.sender === 'you' ? 'You' : 'Stranger'}: ${m.text}`))
      .join('\n');
    const blob = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omeagle-chat-${Date.now()}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className={`ow-exact-chat-card ${isOverlay ? 'is-overlay' : ''}`}>
      {/* Compact Header Toolbar */}
      {!isOverlay && (
        <div className="ow-chat-top-bar">
          <div className="ow-chat-status-summary">
            <span className={`ow-chat-status-text is-${connectionStatus}`}>
              {isConnected
                ? partnerProfile?.country
                  ? `Connected · ${getFlag(partnerProfile.country)} ${partnerProfile.country}`
                  : 'Connected'
                : isSearching
                ? 'Searching...'
                : connectionStatus === 'disconnected'
                ? 'Disconnected'
                : 'Ready to chat'}
            </span>
          </div>

          <div className="ow-chat-top-actions">
            {isConnected && onToggleMiniGamePicker && (
              <button
                type="button"
                className={`ow-chat-tool-btn ${miniGamePickerOpen || miniGameState?.activeGame || miniGameState?.incomingInvite ? 'is-active' : ''}`}
                onClick={onToggleMiniGamePicker}
                title="Play a live mini-game"
                aria-label="Play a live mini-game"
                aria-pressed={Boolean(miniGamePickerOpen || miniGameState?.activeGame)}
              >
                <Gamepad2 size={15} />
              </button>
            )}
            {onOpenAI && (
              <button
                type="button"
                className={`ow-chat-tool-btn ${mode === 'video' ? 'ow-hide-mobile-video' : ''}`}
                onClick={onOpenAI}
                title="Icebreakers, mini-games & translations"
                aria-label="Open icebreakers"
              >
                <Sparkles size={15} />
              </button>
            )}
            {onOpenPreferences && (
              <button
                type="button"
                className={`ow-chat-tool-btn ${mode === 'video' ? 'ow-hide-mobile-video' : ''}`}
                onClick={onOpenPreferences}
                title="Matching filters"
                aria-label="Matching filters"
              >
                <SlidersHorizontal size={15} />
              </button>
            )}
            {hasUserMessages && (
              <button
                type="button"
                className="ow-chat-tool-btn"
                onClick={handleSaveLog}
                title="Save chat transcript"
                aria-label="Save chat transcript"
              >
                <Download size={15} />
              </button>
            )}
            {onReportStranger && isConnected && (
              <button
                type="button"
                className="ow-chat-tool-btn is-danger"
                onClick={onReportStranger}
                title="Report stranger"
                aria-label="Report stranger"
              >
                <Flag size={15} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Messages Transcript */}
      <div
        ref={transcriptRef}
        onScroll={handleTranscriptScroll}
        className="ow-chat-transcript-body"
        role="log"
        aria-live="polite"
      >
        <div className="ow-country-priority-banner">
          <span>Matching worldwide with your current preferences.</span>{' '}
          {onOpenPreferences && (
            <button
              type="button"
              className="ow-inline-link"
              onClick={onOpenPreferences}
            >
              Edit filters
            </button>
          )}
        </div>

        {isSearching && (
          mode === 'text' ? (
            <MatchRoulette
              phase={connectionStatus === 'connecting' ? 'connecting' : 'searching'}
              searchStep={searchStep}
              onOpenPrefs={onOpenPreferences}
              onBrowseLounge={onBrowseLounge}
              compact
            />
          ) : (
            <div className="ow-status-line searching">
              Looking for an available stranger...
            </div>
          )
        )}

        {isConnected && mode === 'text' && !hasUserMessages && (
          <MatchRoulette
            phase="matched"
            partnerProfile={partnerProfile}
            compact
          />
        )}

        {partnerProfile?.interests && partnerProfile.interests.length > 0 && isConnected && (
          <div className="ow-shared-interests-line">
            Shared interests: <strong>{partnerProfile.interests.join(', ')}</strong>
          </div>
        )}

        {messages.map((msg) => {
          if (msg.sender === 'system') {
            return (
              <div key={msg.id} className="ow-system-row">
                {msg.text}
              </div>
            );
          }
          return (
            <div key={msg.id} className="ow-transcript-row">
              <strong className={msg.sender === 'you' ? 'ow-tag-you' : 'ow-tag-stranger'}>
                {msg.sender === 'you' ? 'You:' : 'Stranger:'}
              </strong>
              <span className="ow-transcript-text">{msg.text}</span>
            </div>
          );
        })}

        {isStrangerTyping && (
          <div className="ow-typing-status-line" aria-live="polite">
            <span>Stranger is typing</span>
            <span className="ow-typing-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </div>
        )}

        {connectionStatus === 'disconnected' && (
          <div className="ow-disconnected-area">
            <div className="ow-post-chat-actions">
              <button type="button" className="ow-post-btn" onClick={onStart}>
                New Stranger
              </button>
              {hasUserMessages && (
                <button type="button" className="ow-post-btn is-outline" onClick={handleSaveLog}>
                  Save Chat Log
                </button>
              )}
            </div>
          </div>
        )}

        {isConnected && miniGameState && (miniGamePickerOpen || miniGameState.activeGame || miniGameState.incomingInvite) &&
          onToggleMiniGamePicker && onStartMiniGame && onAcceptMiniGame && onMiniGameEvent && onMiniGameLocalMove && onCloseMiniGame && (
          <MiniGameCard
            state={miniGameState}
            pickerOpen={miniGamePickerOpen}
            onTogglePicker={onToggleMiniGamePicker}
            onStartGame={onStartMiniGame}
            onAcceptInvite={onAcceptMiniGame}
            onSendEvent={onMiniGameEvent}
            onLocalMove={onMiniGameLocalMove}
            onClose={onCloseMiniGame}
          />
        )}

      </div>

      {/* Quick Icebreakers Bar (shows when connected and conversation is fresh) */}
      {isConnected && !hasUserMessages && (
        <div className="icebreaker-chips-bar" aria-label="Quick conversation starters">
          {QUICK_ICEBREAKERS.map((line) => (
            <button
              key={line}
              type="button"
              className="icebreaker-chip"
              onClick={() => handleSendText(line)}
            >
              {line}
            </button>
          ))}
        </div>
      )}

      {/* Bottom Controls Dock */}
      <div className="ow-exact-bottom-bar">
        <button
          type="button"
          className={`ow-bottom-action-btn ${
            stopState === 'really' ? 'is-really' : stopState === 'new' ? 'is-new' : 'is-stop'
          }`}
          onClick={handleSkipBtnClick}
          title="Press Esc twice to stop and match a new stranger"
          aria-label={stopState === 'really' ? 'Confirm stop and find new stranger' : isConnected ? 'Stop chat' : isSearching ? 'Skip search' : 'Find new stranger'}
        >
          <span className="ow-btn-main-label">
            {stopState === 'really' ? 'Really?' : isConnected ? 'Stop' : isSearching ? 'Skip' : 'New'}
          </span>
          <span className="ow-btn-key-hint">Esc</span>
        </button>

        <form onSubmit={handleSend} className="ow-bottom-input-form">
          <input
            ref={inputRef}
            type="text"
            className="ow-bottom-input-field"
            placeholder={
              isConnected
                ? 'Type a message...'
                : isSearching
                ? 'Connecting...'
                : 'Press New to start chatting'
            }
            value={inputText}
            onChange={(e) => handleInputChange(e.target.value)}
            disabled={!isConnected}
            maxLength={MAX_MSG}
            enterKeyHint="send"
            aria-label="Message input"
          />
        </form>

        <button
          type="button"
          className="ow-bottom-action-btn ow-send-action-btn"
          onClick={handleSend}
          disabled={!isConnected || !inputText.trim()}
          title="Press Enter to send"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
