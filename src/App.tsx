import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useLocation, Routes, Route, useNavigate } from 'react-router-dom';
import { Header } from './components/Header';
import { AppNav } from './components/AppNav';
import { LandingPage } from './components/LandingPage';
import { VideoGrid } from './components/VideoChat/VideoGrid';
import { ControlsBar } from './components/VideoChat/ControlsBar';
import { AIIcebreakersModal } from './components/VideoChat/AIIcebreakersModal';
import { ChatBox } from './components/Chat/ChatBox';
import { Footer } from './components/Footer';
import { AgeGateModal } from './components/Modals/AgeGateModal';
import { ProfileModal } from './components/Modals/ProfileModal';
import { InviteToast } from './components/InviteToast';
// Lazy load secondary pages & modals for fast initial load
const Lounge = React.lazy(() => import('./pages/Lounge').then(m => ({ default: m.Lounge })));
const Discover = React.lazy(() => import('./pages/Discover').then(m => ({ default: m.Discover })));
const History = React.lazy(() => import('./pages/History').then(m => ({ default: m.History })));
const Friends = React.lazy(() => import('./pages/Friends').then(m => ({ default: m.Friends })));
const About = React.lazy(() => import('./pages/About').then(m => ({ default: m.About })));
const Privacy = React.lazy(() => import('./pages/Privacy').then(m => ({ default: m.Privacy })));
const Terms = React.lazy(() => import('./pages/Terms').then(m => ({ default: m.Terms })));
const Contact = React.lazy(() => import('./pages/Contact').then(m => ({ default: m.Contact })));
const Blog = React.lazy(() => import('./pages/Blog').then(m => ({ default: m.Blog })));
const Safety = React.lazy(() => import('./pages/Safety').then(m => ({ default: m.Safety })));
const CommunityGuidelines = React.lazy(() => import('./pages/CommunityGuidelines').then(m => ({ default: m.CommunityGuidelines })));
const SettingsModal = React.lazy(() => import('./components/Modals/SettingsModal').then(m => ({ default: m.SettingsModal })));
const PreferencesModal = React.lazy(() => import('./components/Modals/PreferencesModal').then(m => ({ default: m.PreferencesModal })));
const ReportModal = React.lazy(() => import('./components/Modals/ReportModal').then(m => ({ default: m.ReportModal })));
const LandingPageVariant = React.lazy(() => import('./pages/LandingPageVariant').then(m => ({ default: m.LandingPageVariant })));
import type { ChatMode, ConnectionStatus, IncomingInvite, LiveReactionType, MiniGameEvent, MiniGameType, PartnerProfile } from './types/chat';
import { joinQueue, leaveQueue, endCall, cleanupAfterSkip } from './services/queue';
import { createCallChannel, type CallChannel } from './services/signaling';
import { realtime } from './services/realtime';
import type { ConnectionQuality } from './services/webrtc';
import { useWebRTC } from './hooks/useWebRTC';
import { useMedia } from './hooks/useMedia';
import { useChat } from './hooks/useChat';
import { useSocialState } from './hooks/useSocialState';
import { useSettingsContext } from './contexts/SettingsContext';
import { useThemeContext } from './contexts/ThemeContext';
import { subscribeOnlineCount } from './lib/auth';
import { trackChatStart, trackMatchFound, trackChatEnd, trackSkipNext } from './services/gtm';
import { playGameSound, playMatchFound, playMessageReceived, playReactionSound, playStrangerConnected, playStrangerDisconnected, playSwipeSwoosh, triggerHaptic, unlockAudio } from './services/sounds';
import { INITIAL_MINI_GAME_STATE, getRpsOutcome, getTttWinner, type MiniGameState } from './components/Chat/MiniGameCard';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';

function buildPartnerMessage(profile?: PartnerProfile | null): string {
  if (!profile) return "You're now chatting with a random stranger. Say hi!";
  const parts: string[] = [];
  if (profile.country) {
    const flag = String.fromCodePoint(
      ...[...profile.country.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0))
    );
    parts.push(`a stranger from ${flag} ${profile.country}`);
  } else {
    parts.push('a random stranger');
  }
  if (profile.interests && profile.interests.length > 0) {
    const shared = profile.interests.slice(0, 5).join(', ');
    parts[0] += ` who likes ${shared}`;
  }
  return `You're now chatting with ${parts[0]}. Say hi!`;
}

export const App: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useThemeContext();
  const { settings, updateSettings } = useSettingsContext();
  const social = useSocialState();
  const webrtc = useWebRTC();
  const media = useMedia();
  const chat = useChat();

  const [mode, setMode] = useState<ChatMode>('landing');
  const [onlineCount, setOnlineCount] = useState(1);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('idle');
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPrefsOpen, setIsPrefsOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchStep, setSearchStep] = useState(0);
  const [partnerProfile, setPartnerProfile] = useState<PartnerProfile | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [isVideoBlurred, setIsVideoBlurred] = useState(Boolean(settings.matchBlur));
  const [incomingInvite, setIncomingInvite] = useState<IncomingInvite | null>(null);
  const [incomingReaction, setIncomingReaction] = useState<{ id: number; type: LiveReactionType } | null>(null);
  const [connectionQuality, setConnectionQuality] = useState<ConnectionQuality | null>(null);
  const [miniGameState, setMiniGameState] = useState<MiniGameState>(INITIAL_MINI_GAME_STATE);
  const [miniGamePickerOpen, setMiniGamePickerOpen] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(() => {
    try { return sessionStorage.getItem('omeagle_age_verified') === 'true'; } catch { return false; }
  });

  const anyModalOpen = isSettingsOpen || isPrefsOpen || isReportOpen || isAIOpen || isProfileOpen || !ageConfirmed;
  const soundEnabledRef = useRef(settings.soundEnabled !== false);
  soundEnabledRef.current = settings.soundEnabled !== false;
  const activeHistoryIdRef = useRef<string | null>(null);
  const matchStartedAtRef = useRef<number>(0);
  const miniGameStateRef = useRef<MiniGameState>(INITIAL_MINI_GAME_STATE);
  miniGameStateRef.current = miniGameState;
  const broadenedRef = useRef(false);

  const friendPublicIds = React.useMemo(() => {
    const ids = new Set<string>();
    for (const f of social.friends) {
      if (f.publicId) ids.add(f.publicId);
    }
    return ids;
  }, [social.friends]);

  // Keep server-side Lounge profile & preferences synced in memory
  useEffect(() => {
    realtime.syncProfile(social.profile, {
      country: settings.country,
      gender: settings.gender,
      interests: settings.interests,
      preferredGender: settings.preferredGender,
      preferredCountries: settings.preferredCountries,
      adultRoom: Boolean(settings.adultRoom),
    });
  }, [
    social.profile,
    settings.country,
    settings.gender,
    settings.interests,
    settings.preferredGender,
    settings.preferredCountries,
    settings.adultRoom,
  ]);

  // Play a distinct chime the moment WebRTC video goes live
  const prevStatusRef = useRef<ConnectionStatus>('idle');
  useEffect(() => {
    if (connectionStatus === 'connected' && prevStatusRef.current !== 'connected') {
      if (soundEnabledRef.current) playStrangerConnected();
      triggerHaptic('match');
    }
    prevStatusRef.current = connectionStatus;
  }, [connectionStatus]);

  // Reset scroll position on route change (preserving in-page #hash anchors)
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname, location.hash]);

  const roomIdRef = useRef<string | null>(null);
  const callChannelRef = useRef<CallChannel | null>(null);
  const currentModeRef = useRef<ChatMode>('landing');
  const initiatorRef = useRef<boolean>(false);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingModeRef = useRef<'video' | 'text' | null>(null);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initiatorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startRunIdRef = useRef(0);
  const handleMatchFoundRef = useRef<((callId: string, initiator: boolean, profile?: PartnerProfile | null, matchModeOverride?: 'video' | 'text') => Promise<void>) | null>(null);

  currentModeRef.current = mode;
  // Keep ref in sync so callbacks always see the latest stream
  localStreamRef.current = media.localStream;

  const clearPendingTimers = useCallback(() => {
    if (nextTimerRef.current) {
      clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
    if (initiatorTimerRef.current) {
      clearTimeout(initiatorTimerRef.current);
      initiatorTimerRef.current = null;
    }
  }, []);

  const cleanupCallChannel = useCallback(async () => {
    if (callChannelRef.current) {
      try { await callChannelRef.current.sendDisconnect(); } catch { }
      callChannelRef.current.cleanup();
      callChannelRef.current = null;
    }
  }, []);

  const finalizeHistoryDuration = useCallback(() => {
    if (activeHistoryIdRef.current && matchStartedAtRef.current > 0) {
      const sec = Math.max(1, Math.round((Date.now() - matchStartedAtRef.current) / 1000));
      social.updateHistoryDuration(activeHistoryIdRef.current, sec);
    }
    activeHistoryIdRef.current = null;
    matchStartedAtRef.current = 0;
  }, [social]);

  const resetMiniGame = useCallback(() => {
    miniGameStateRef.current = INITIAL_MINI_GAME_STATE;
    setMiniGameState(INITIAL_MINI_GAME_STATE);
    setMiniGamePickerOpen(false);
  }, []);

  const applyMiniGameEvent = useCallback((event: MiniGameEvent, isLocal: boolean) => {
    const prev = miniGameStateRef.current;
    let next: MiniGameState = prev;
    let sound: 'start' | 'move' | 'win' | 'lose' | 'draw' | null = null;

    if (event.action === 'close') {
      next = INITIAL_MINI_GAME_STATE;
    } else if (event.action === 'invite') {
      sound = 'start';
      if (isLocal) {
        next = {
          ...INITIAL_MINI_GAME_STATE,
          activeGame: event.game,
          role: 'host',
          accepted: false,
          round: 0,
        };
      } else {
        triggerHaptic('light');
        next = {
          ...INITIAL_MINI_GAME_STATE,
          incomingInvite: event.game,
        };
      }
    } else if (event.action === 'accept') {
      sound = 'start';
      if (isLocal) {
        const keepMoves = prev.activeGame === event.game;
        next = {
          ...(keepMoves ? prev : INITIAL_MINI_GAME_STATE),
          activeGame: event.game,
          role: 'guest',
          accepted: true,
          incomingInvite: null,
        };
      } else {
        next = {
          ...prev,
          activeGame: prev.activeGame || event.game,
          accepted: true,
          incomingInvite: null,
        };
      }
    } else if (event.action === 'reset') {
      const nextRound = typeof event.round === 'number' ? event.round : prev.round + 1;
      sound = 'start';
      next = {
        ...prev,
        round: nextRound,
        myRps: null,
        theirRps: null,
        board: Array(9).fill(null),
        turn: nextRound % 2 === 0 ? 'X' : 'O',
        myWyr: null,
        theirWyr: null,
      };
    } else if (event.action === 'move') {
      if (event.game === 'rps' && typeof event.value === 'string') {
        const nextMy = isLocal ? event.value : prev.myRps;
        const nextTheir = isLocal ? prev.theirRps : event.value;
        let myScore = prev.myScore;
        let theirScore = prev.theirScore;
        if (nextMy && nextTheir && !(prev.myRps && prev.theirRps)) {
          const outcome = getRpsOutcome(nextMy, nextTheir);
          if (outcome === 'win') {
            myScore += 1;
            sound = 'win';
          } else if (outcome === 'lose') {
            theirScore += 1;
            sound = 'lose';
          } else {
            sound = 'draw';
          }
        } else {
          sound = 'move';
        }
        next = {
          ...prev,
          activeGame: prev.activeGame || 'rps',
          myRps: nextMy,
          theirRps: nextTheir,
          myScore,
          theirScore,
        };
      } else if (event.game === 'ttt' && typeof event.value === 'number') {
        const idx = event.value;
        if (idx < 0 || idx > 8 || prev.board[idx] !== null) return;
        const mySymbol: 'X' | 'O' = prev.role === 'host' ? 'X' : 'O';
        const theirSymbol: 'X' | 'O' = mySymbol === 'X' ? 'O' : 'X';
        const mark: 'X' | 'O' = isLocal ? mySymbol : theirSymbol;
        const nextBoard = [...prev.board];
        nextBoard[idx] = mark;
        const { winner } = getTttWinner(nextBoard);
        if (winner === 'draw') sound = 'draw';
        else if (winner === mySymbol) sound = 'win';
        else if (winner) sound = 'lose';
        else sound = 'move';
        next = {
          ...prev,
          activeGame: prev.activeGame || 'ttt',
          board: nextBoard,
          turn: mark === 'X' ? 'O' : 'X',
        };
      } else if (event.game === 'wyr' && typeof event.value === 'string') {
        const nextMy = isLocal ? event.value : prev.myWyr;
        const nextTheir = isLocal ? prev.theirWyr : event.value;
        if (nextMy && nextTheir && !(prev.myWyr && prev.theirWyr)) {
          sound = nextMy === nextTheir ? 'win' : 'draw';
        } else {
          sound = 'move';
        }
        next = {
          ...prev,
          activeGame: prev.activeGame || 'wyr',
          myWyr: nextMy,
          theirWyr: nextTheir,
        };
      }
    }

    miniGameStateRef.current = next;
    setMiniGameState(next);
    if (sound && soundEnabledRef.current) {
      playGameSound(sound);
    }
  }, []);

  const handleToggleMiniGamePicker = useCallback(() => {
    setMiniGamePickerOpen(prev => !prev);
  }, []);

  const handleStartMiniGame = useCallback((game: MiniGameType) => {
    const ev: MiniGameEvent = { game, action: 'invite', round: 0 };
    setMiniGamePickerOpen(false);
    applyMiniGameEvent(ev, true);
    callChannelRef.current?.sendGameEvent(ev);
  }, [applyMiniGameEvent]);

  const handleAcceptMiniGame = useCallback((game: MiniGameType) => {
    const ev: MiniGameEvent = { game, action: 'accept', round: 0 };
    setMiniGamePickerOpen(false);
    applyMiniGameEvent(ev, true);
    callChannelRef.current?.sendGameEvent(ev);
  }, [applyMiniGameEvent]);

  const handleMiniGameSendEvent = useCallback((ev: MiniGameEvent) => {
    callChannelRef.current?.sendGameEvent(ev);
  }, []);

  const handleMiniGameLocalMove = useCallback((ev: MiniGameEvent) => {
    applyMiniGameEvent(ev, true);
  }, [applyMiniGameEvent]);

  const handleCloseMiniGame = useCallback(() => {
    const active = miniGameStateRef.current.activeGame || miniGameStateRef.current.incomingInvite;
    resetMiniGame();
    if (active) {
      callChannelRef.current?.sendGameEvent({ game: active, action: 'close' });
    }
  }, [resetMiniGame]);

  const handleStrangerDisconnected = useCallback(() => {
    clearPendingTimers();
    finalizeHistoryDuration();
    if (soundEnabledRef.current) {
      playStrangerDisconnected();
    }
    setConnectionStatus('disconnected');
    setConnectionQuality(null);
    setRemoteStream(null);
    setPartnerProfile(null);
    resetMiniGame();
    roomIdRef.current = null;
    callChannelRef.current?.cleanup();
    callChannelRef.current = null;
    webrtc.cleanup();
    chat.addSystemMessage('Stranger has disconnected.');
  }, [webrtc, chat, finalizeHistoryDuration, clearPendingTimers, resetMiniGame]);

  const handleStrangerTimeout = useCallback(() => {
    clearPendingTimers();
    setConnectionStatus('timed-out');
    setConnectionQuality(null);
    setRemoteStream(null);
    setPartnerProfile(null);
    resetMiniGame();
    roomIdRef.current = null;
    callChannelRef.current?.cleanup();
    callChannelRef.current = null;
    webrtc.cleanup();
    chat.addSystemMessage('Stranger took too long to respond. Finding someone new...');
    nextTimerRef.current = setTimeout(() => {
      nextTimerRef.current = null;
      const m = currentModeRef.current;
      if (m === 'video' || m === 'text') {
        startChatRef.current?.(m);
      }
    }, 1500);
  }, [webrtc, chat, clearPendingTimers]);
  void handleStrangerTimeout;

  const handleOffer = useCallback(async (offer: RTCSessionDescriptionInit) => {
    const callId = roomIdRef.current;
    const channel = callChannelRef.current;
    if (!callId || !channel) return;

    let localStream = localStreamRef.current;
    if (!localStream && currentModeRef.current === 'video') {
      const result = await media.startMedia(settings);
      localStream = result.stream;
      if (!localStream) {
        const errMsg = media.handleError(result.error ?? new Error('no camera'));
        setMediaError(errMsg);
        chat.addSystemMessage(errMsg);
        return;
      }
      localStreamRef.current = localStream;
    }

    if (!localStream || roomIdRef.current !== callId) return;

    try {
      await webrtc.setupReceiver(callId, localStream, offer, {
        sendOffer: channel.sendOffer,
        sendAnswer: channel.sendAnswer,
        sendIceCandidate: channel.sendIceCandidate,
      }, {
        onRemoteStream: (stream) => setRemoteStream(stream),
        onConnectionStateChange: (state) => {
          if (state === 'connected') {
            setConnectionStatus('connected');
          } else if (state === 'disconnected' || state === 'failed') {
            handleStrangerDisconnected();
          }
        },
        onQualityChange: setConnectionQuality,
      });
    } catch (err) {
      console.error('[app] handleOffer error:', err);
    }
  }, [webrtc, media, settings, chat, handleStrangerDisconnected]);

  const handleMatchFound = useCallback(async (callId: string, initiator: boolean, profile?: PartnerProfile | null, matchModeOverride?: 'video' | 'text') => {
    const activeMode = matchModeOverride || (currentModeRef.current === 'text' ? 'text' : 'video');
    roomIdRef.current = callId;
    initiatorRef.current = initiator;
    setPartnerProfile(profile || null);
    setIsVideoBlurred(Boolean(settings.matchBlur || settings.adultRoom));
    setIncomingReaction(null);
    setConnectionQuality(null);
    resetMiniGame();
    chat.clearMessages();
    chat.addSystemMessage(buildPartnerMessage(profile));
    setConnectionStatus('connecting');

    activeHistoryIdRef.current = social.addHistoryItem(profile, activeMode, 0);
    matchStartedAtRef.current = Date.now();

    trackMatchFound(activeMode);
    if (soundEnabledRef.current) {
      playMatchFound();
    }

    const channel = createCallChannel(callId, {
      onOffer: handleOffer,
      onAnswer: webrtc.handleRemoteAnswer,
      onIceCandidate: webrtc.handleRemoteICE,
      onStrangerDisconnected: handleStrangerDisconnected,
      onStrangerTyping: chat.handleStrangerTyping,
      onStrangerStopTyping: chat.handleStrangerStopTyping,
      onReceiveMessage: (msg: string) => {
        chat.addMessage('stranger', msg);
        if (soundEnabledRef.current) {
          playMessageReceived();
        }
      },
      onReaction: (reaction) => {
        setIncomingReaction({ id: Date.now(), type: reaction });
        if (soundEnabledRef.current) playReactionSound(reaction);
        triggerHaptic('light');
      },
      onGameEvent: (ev) => {
        applyMiniGameEvent(ev, false);
      },
      onFriendRequest: (reqProfile) => {
        chat.addSystemMessage(`${reqProfile.displayName || 'Stranger'} added you as a friend! Tap the Add Friend icon to save them too.`);
        social.addFriend({
          publicId: reqProfile.publicId,
          displayName: reqProfile.displayName || 'Friend',
          avatarColor: reqProfile.avatarColor,
          country: reqProfile.country,
          gender: reqProfile.gender,
          interests: reqProfile.interests,
        });
      },
      onFriendAccepted: (accProfile) => {
        chat.addSystemMessage(`You and ${accProfile.displayName || 'Stranger'} are now saved friends!`);
      },
      onChannelStatus: (status) => {
        if (status !== 'SUBSCRIBED') return;
        if (initiator && activeMode === 'video') {
          if (initiatorTimerRef.current) clearTimeout(initiatorTimerRef.current);
          initiatorTimerRef.current = setTimeout(async () => {
            initiatorTimerRef.current = null;
            const ch = callChannelRef.current;
            if (roomIdRef.current !== callId || !ch) return;

            let localStream = localStreamRef.current;
            if (!localStream) {
              const result = await media.startMedia(settings);
              localStream = result.stream;
              if (!localStream) {
                const errMsg = media.handleError(result.error ?? new Error('no camera'));
                setMediaError(errMsg);
                chat.addSystemMessage(errMsg);
                return;
              }
              localStreamRef.current = localStream;
            }
            if (roomIdRef.current !== callId || !callChannelRef.current) return;

            try {
              await webrtc.setupInitiator(callId, localStream, {
                sendOffer: ch.sendOffer,
                sendAnswer: ch.sendAnswer,
                sendIceCandidate: ch.sendIceCandidate,
              }, {
                onRemoteStream: (stream) => setRemoteStream(stream),
                onConnectionStateChange: (state) => {
                  if (state === 'connected') {
                    setConnectionStatus('connected');
                  } else if (state === 'disconnected' || state === 'failed') {
                    handleStrangerDisconnected();
                  }
                },
                onQualityChange: setConnectionQuality,
              });
            } catch (err) {
              console.error('[app] WebRTC initiator error:', err);
            }
          }, 80);
        } else {
          // Text mode or non-initiator: channel is ready, mark connected
          // (Non-initiator in video mode gets 'connected' from WebRTC onConnectionStateChange)
          if (activeMode === 'text') {
            setConnectionStatus('connected');
          }
          // Non-initiator in video mode: wait for WebRTC onConnectionStateChange
        }
      },
    });

    callChannelRef.current = channel;
  }, [chat, webrtc, media, settings, handleOffer, handleStrangerDisconnected, social, resetMiniGame, applyMiniGameEvent]);

  handleMatchFoundRef.current = handleMatchFound;

  const startChatRef = useRef<(chatMode: 'video' | 'text', adultRoomOverride?: boolean) => Promise<void>>();

  const startChat = useCallback(async (chatMode: 'video' | 'text', adultRoomOverride?: boolean) => {
    const runId = ++startRunIdRef.current;
    clearPendingTimers();
    const useAdultRoom = adultRoomOverride !== undefined ? adultRoomOverride : Boolean(settings.adultRoom);
    if (adultRoomOverride !== undefined && adultRoomOverride !== Boolean(settings.adultRoom)) {
      updateSettings({ adultRoom: adultRoomOverride });
    }
    if (useAdultRoom) {
      setIsVideoBlurred(true);
    }
    await cleanupCallChannel();
    if (runId !== startRunIdRef.current) return;
    // Unlock AudioContext on user gesture so match chime works on mobile
    unlockAudio();
    setMode(chatMode);
    setConnectionStatus('searching');
    setConnectionQuality(null);
    setRemoteStream(null);
    setPartnerProfile(null);
    setMediaError(null);
    resetMiniGame();
    chat.clearMessages();
    webrtc.cleanup();

    trackChatStart(chatMode);

    if (chatMode === 'video') {
      const result = await media.startMedia(settings);
      if (runId !== startRunIdRef.current) return;
      if (!result.stream) {
        const errMsg = media.handleError(result.error ?? new Error('no camera'));
        setMediaError(errMsg);
        chat.addSystemMessage(errMsg);
        setConnectionStatus('idle');
        return;
      }
      localStreamRef.current = result.stream;
    }

    if (runId !== startRunIdRef.current) return;

    try {
      await joinQueue(chatMode, {
        country: settings.country,
        gender: settings.gender,
        interests: settings.interests,
        preferredGender: settings.preferredGender,
        preferredCountries: settings.preferredCountries,
        adultRoom: useAdultRoom,
      });
    } catch (err) {
      console.error('[matching] join error:', err);
      const msg = err instanceof Error ? err.message : String(err);
      chat.addSystemMessage(`Failed to connect: ${msg}`);
      setConnectionStatus('idle');
    }
  }, [settings, media, webrtc, chat, cleanupCallChannel, updateSettings, clearPendingTimers, resetMiniGame]);

  startChatRef.current = startChat;

  const handleStop = useCallback(async () => {
    startRunIdRef.current += 1;
    clearPendingTimers();
    finalizeHistoryDuration();
    await leaveQueue();
    await cleanupCallChannel();
    const callId = roomIdRef.current;
    if (callId) {
      await endCall(callId);
    }
    roomIdRef.current = null;
    webrtc.cleanup();
    media.stopMedia();
    localStreamRef.current = null;
    setRemoteStream(null);
    setPartnerProfile(null);
    setConnectionQuality(null);
    setConnectionStatus('idle');
    setMediaError(null);
    resetMiniGame();
    chat.addSystemMessage('You have disconnected.');

    trackChatEnd(currentModeRef.current);
  }, [webrtc, media, chat, cleanupCallChannel, finalizeHistoryDuration, clearPendingTimers, resetMiniGame]);

  const handleNext = useCallback(async () => {
    startRunIdRef.current += 1;
    clearPendingTimers();
    finalizeHistoryDuration();
    if (soundEnabledRef.current) {
      playSwipeSwoosh();
    }
    triggerHaptic('light');

    const callId = roomIdRef.current;
    roomIdRef.current = null;
    if (callChannelRef.current) {
      try { void callChannelRef.current.sendDisconnect(); } catch {}
      callChannelRef.current.cleanup();
      callChannelRef.current = null;
    }
    void leaveQueue();
    if (callId) {
      void cleanupAfterSkip(callId);
    }

    webrtc.cleanup();
    setRemoteStream(null);
    setPartnerProfile(null);
    setConnectionQuality(null);
    resetMiniGame();

    trackSkipNext(currentModeRef.current);

    // Switch instantly without flashing the idle globe screen or waiting 250ms
    const targetMode = currentModeRef.current;
    if (targetMode === 'video' || targetMode === 'text') {
      setConnectionStatus('searching');
      void startChatRef.current?.(targetMode);
    } else {
      setConnectionStatus('idle');
    }
  }, [webrtc, finalizeHistoryDuration, clearPendingTimers, resetMiniGame]);

  const handleFlipCamera = useCallback(() => {
    media.flipCamera((newTrack) => {
      const sender = webrtc.getVideoSender();
      if (sender) sender.replaceTrack(newTrack);
    });
  }, [media, webrtc]);

  const handleSendMessage = useCallback((text: string) => {
    chat.addMessage('you', text);
    const channel = callChannelRef.current;
    if (channel) {
      channel.sendMessage(text);
    }
  }, [chat]);

  const { addSystemMessage } = chat;

  // Live WebSocket presence count, matchmaking & incoming Lounge invite subscription
  useEffect(() => {
    const unsubscribeCount = subscribeOnlineCount(setOnlineCount);
    const unsubscribeMatch = realtime.subscribeMatch(({ roomId, mode: matchMode, initiator, partnerProfile: profile }) => {
      if (currentModeRef.current !== matchMode) {
        setMode(matchMode);
      }
      navigate('/');
      handleMatchFoundRef.current?.(roomId, initiator, profile, matchMode);
    });
    const unsubscribeInvites = realtime.subscribeInvites((invite) => {
      setIncomingInvite(invite);
      if (soundEnabledRef.current) playMatchFound();
      triggerHaptic('match');
    });
    const unsubscribeErrors = realtime.subscribeErrors((message) => {
      addSystemMessage(message);
      setConnectionStatus(prev => (prev === 'searching' ? 'idle' : prev));
    });
    return () => {
      unsubscribeCount();
      unsubscribeMatch();
      unsubscribeInvites();
      unsubscribeErrors();
    };
  }, [navigate, addSystemMessage]);

  // Search progress feedback for longer matching queues
  useEffect(() => {
    if (connectionStatus !== 'searching') {
      setSearchStep(0);
      broadenedRef.current = false;
      return;
    }
    const timer1 = setTimeout(() => setSearchStep(1), 12000);
    const timer2 = setTimeout(() => setSearchStep(2), 24000);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [connectionStatus]);

  // Auto-broaden matching filters at 12s without mutating saved preferences (strictly preserves Adult Room isolation)
  useEffect(() => {
    if (connectionStatus !== 'searching' || searchStep !== 1 || broadenedRef.current) return;
    broadenedRef.current = true;
    const activeMode = currentModeRef.current;
    if (activeMode !== 'video' && activeMode !== 'text') return;
    const hasNarrowFilters =
      (settings.preferredGender && settings.preferredGender !== 'any') ||
      Boolean(settings.preferredCountries && settings.preferredCountries.length > 0) ||
      Boolean(settings.interests && settings.interests.length > 0);
    if (!hasNarrowFilters) return;
    joinQueue(activeMode, { adultRoom: Boolean(settings.adultRoom) }).catch(() => {});
    addSystemMessage('No exact filter match yet — broadened search worldwide (your saved filters stay unchanged).');
  }, [connectionStatus, searchStep, settings.preferredGender, settings.preferredCountries, settings.interests, settings.adultRoom, addSystemMessage]);

  // Read PWA manifest shortcut query params (?mode=video or ?mode=text)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const shortcutMode = params.get('mode');
      if (shortcutMode === 'video' || shortcutMode === 'text') {
        if (ageConfirmed) {
          startChatRef.current?.(shortcutMode);
        } else {
          pendingModeRef.current = shortcutMode;
        }
      }
    } catch {
      // ignore invalid URL search params
    }
  }, [ageConfirmed]);

  // Global keyboard shortcuts for video mode (M: Mute, V: Camera, ArrowRight: Next)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen || mode !== 'video') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }
      const key = e.key.toLowerCase();
      if (key === 'm') {
        e.preventDefault();
        media.toggleMute();
      } else if (key === 'v') {
        e.preventDefault();
        media.toggleVideo();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [anyModalOpen, mode, media, handleNext]);

  // Cleanup on unmount
  useEffect(() => () => {
    clearPendingTimers();
    leaveQueue();
    cleanupCallChannel();
  }, [cleanupCallChannel, clearPendingTimers]);

  const openPage = (page: string) => navigate(`/${page}`);

  const handleAgeConfirm = useCallback(() => {
    try {
      sessionStorage.setItem('omeagle_age_verified', 'true');
    } catch {
      // ignore storage errors in restricted contexts
    }
    setAgeConfirmed(true);
    if (pendingModeRef.current) {
      const targetMode = pendingModeRef.current;
      pendingModeRef.current = null;
      setTimeout(() => startChatRef.current?.(targetMode), 50);
    }
  }, []);

  const handleAcceptInvite = useCallback(async (invite: IncomingInvite) => {
    setIncomingInvite(null);
    setMode(invite.mode);
    navigate('/');
    if (invite.mode === 'video') {
      const result = await media.startMedia(settings);
      if (!result.stream) {
        const errMsg = media.handleError(result.error ?? new Error('no camera'));
        setMediaError(errMsg);
        chat.addSystemMessage(errMsg);
        setConnectionStatus('idle');
        realtime.declineInvite(invite.inviteId);
        return;
      }
    }
    realtime.acceptInvite(invite.inviteId);
  }, [media, settings, navigate, chat]);

  const handleDeclineInvite = useCallback((invite: IncomingInvite) => {
    setIncomingInvite(null);
    realtime.declineInvite(invite.inviteId);
  }, []);

  const handleAddCurrentPartnerAsFriend = useCallback(() => {
    if (!partnerProfile) return;
    social.addFriend({
      publicId: partnerProfile.publicId,
      displayName: partnerProfile.displayName || 'Stranger',
      avatarColor: partnerProfile.avatarColor,
      country: partnerProfile.country,
      gender: partnerProfile.gender,
      interests: partnerProfile.interests,
    });
    callChannelRef.current?.sendFriendRequest();
    chat.addSystemMessage(`Saved ${partnerProfile.displayName || 'Stranger'} to your Friends list.`);
  }, [partnerProfile, social, chat]);

  const isVideoWorkspaceRoute = mode === 'video' && location.pathname === '/';

  return (
    <div className={`app-container${isVideoWorkspaceRoute ? ' chatting' : ''}`} onClick={unlockAudio} onTouchStart={unlockAudio}>
      <Header
        currentMode={mode}
        onSelectMode={(m) => {
          if (m === 'landing') {
            if (connectionStatus !== 'idle' || media.localStream) {
              void handleStop();
            }
            setMode('landing');
            return;
          }
          if (m !== mode) {
            void startChat(m as 'video' | 'text');
          } else if (connectionStatus === 'idle') {
            void startChat(m as 'video' | 'text');
          }
        }}
        onlineCount={onlineCount}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
        profile={social.profile}
        onOpenProfile={() => setIsProfileOpen(true)}
      />

      <AppNav
        currentMode={mode}
        onSelectMode={(m) => {
          if (m === 'landing') {
            if (connectionStatus !== 'idle' || media.localStream) {
              void handleStop();
            }
            setMode('landing');
            return;
          }
          if (m !== mode) {
            void startChat(m as 'video' | 'text');
          } else if (connectionStatus === 'idle') {
            void startChat(m as 'video' | 'text');
          }
        }}
        profile={social.profile}
        onOpenProfile={() => setIsProfileOpen(true)}
        friendsCount={social.friends.length}
        historyCount={social.history.length}
        hideOnMobile={isVideoWorkspaceRoute}
      />

      <main className="main-content">
        <React.Suspense fallback={null}>
          <Routes>
            <Route
              path="/lounge"
              element={
                <Lounge
                  profile={social.profile}
                  onOpenProfile={() => setIsProfileOpen(true)}
                  onInvite={(user, inviteMode) => {
                    realtime.sendInvite(user.publicId, inviteMode);
                  }}
                  onStartRandom={(targetMode) => {
                    navigate('/');
                    startChat(targetMode);
                  }}
                  onAddFriend={(user) => social.addFriend(user)}
                  friendPublicIds={friendPublicIds}
                />
              }
            />
            <Route
              path="/discover"
              element={
                <Discover
                  onStartWithInterest={(interest, targetMode) => {
                    const current = settings.interests || [];
                    const merged = current.includes(interest) ? current : [interest, ...current].slice(0, 10);
                    updateSettings({ interests: merged });
                    navigate('/');
                    startChat(targetMode);
                  }}
                />
              }
            />
            <Route
              path="/history"
              element={
                <History
                  history={social.history}
                  friendPublicIds={friendPublicIds}
                  onAddFriend={(item) => social.addFriend({
                    publicId: item.partnerPublicId,
                    displayName: item.displayName,
                    avatarColor: item.avatarColor,
                    country: item.country,
                    gender: item.gender,
                    interests: item.interests,
                  })}
                  onRemoveItem={social.removeHistoryItem}
                  onClearHistory={social.clearHistory}
                  onStartMatch={(targetMode) => {
                    navigate('/');
                    startChat(targetMode);
                  }}
                />
              }
            />
            <Route
              path="/friends"
              element={
                <Friends
                  friends={social.friends}
                  profile={social.profile}
                  onOpenProfile={() => setIsProfileOpen(true)}
                  onRemoveFriend={social.removeFriend}
                  onUpdateNote={social.updateFriendNote}
                  onInviteFriend={(publicId, inviteMode) => {
                    realtime.sendInvite(publicId, inviteMode);
                  }}
                />
              }
            />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/omeagle-free-random-video-chat" element={<Blog article="article1" />} />
            <Route path="/blog/best-omegle-alternatives" element={<Blog article="article2" />} />
            <Route path="/blog/safe-video-chat-guide" element={<Blog article="article3" />} />
            <Route path="/blog/ometv-alternative" element={<Blog article="article4" />} />
            <Route path="/blog/no-signup-video-chat" element={<Blog article="article5" />} />
            <Route path="/blog/text-chat-with-strangers" element={<Blog article="article6" />} />
            <Route path="/blog/is-omegle-still-available" element={<Blog article="is-omegle-still-available" />} />
            <Route path="/blog/what-replaced-omegle" element={<Blog article="what-replaced-omegle" />} />
            <Route path="/blog/is-random-video-chat-safe" element={<Blog article="is-random-video-chat-safe" />} />
            <Route path="/blog/how-to-talk-to-strangers-online" element={<Blog article="how-to-talk-to-strangers-online" />} />
            <Route path="/blog/best-video-chat-sites-for-india" element={<Blog article="best-video-chat-sites-for-india" />} />
            <Route path="/blog/anonymous-video-chat-guide" element={<Blog article="anonymous-video-chat-guide" />} />
            <Route path="/blog/how-to-meet-people-online-safely" element={<Blog article="how-to-meet-people-online-safely" />} />
            <Route path="/blog/10-free-random-video-chat-websites" element={<Blog article="10-free-random-video-chat-websites" />} />
            <Route path="/blog/chat-with-strangers-free" element={<Blog article="chat-with-strangers-free" />} />
            <Route path="/blog/anjaan-logo-se-video-call-baat-kaise-kare" element={<Blog article="anjaan-logo-se-video-call-baat-kaise-kare" />} />
            <Route path="/blog/bina-registration-online-text-chat" element={<Blog article="bina-registration-online-text-chat" />} />
            <Route path="/blog/online-dost-kaise-banaye-videshi-friends" element={<Blog article="online-dost-kaise-banaye-videshi-friends" />} />
            <Route path="/blog/live-webcam-chat-strangers-free" element={<Blog article="live-webcam-chat-strangers-free" />} />
            <Route path="/safety" element={<Safety />} />
            <Route path="/community-guidelines" element={<CommunityGuidelines />} />
            <Route path="/compare/:slug" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} />} />
            <Route path="/tag/:slug" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} />} />
            {/* Multilingual Hubs */}
            <Route path="/hi" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="hi" />} />
            <Route path="/bn" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="bn" />} />
            <Route path="/ta" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="ta" />} />
            <Route path="/te" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="te" />} />
            <Route path="/mr" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="mr" />} />
            <Route path="/gu" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="gu" />} />
            <Route path="/kn" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="kn" />} />
            <Route path="/ml" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="ml" />} />
            <Route path="/pa" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="pa" />} />
            <Route path="/ur" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="ur" />} />
            <Route path="/ar" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="ar" />} />
            <Route path="/ne" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="ne" />} />
            <Route path="/si" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedLang="si" />} />
            <Route path="/:lang/:slug" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} />} />
            {/* Omegle Alternatives */}
            <Route path="/omegle-alternative-no-login" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="omegle-alternative-no-login" />} />
            <Route path="/ometv-alternative" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="ometv-alternative" />} />
            <Route path="/emerald-chat-alternative" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="emerald-chat-alternative" />} />
            <Route path="/joingy-alternative" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="joingy-alternative" />} />
            <Route path="/chatroulette-alternative" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="chatroulette-alternative" />} />
            <Route path="/monkey-app-alternative" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="monkey-app-alternative" />} />
            {/* Popular Chat Features */}
            <Route path="/random-video-chat-no-signup" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="random-video-chat-no-signup" />} />
            <Route path="/talk-to-strangers-free" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="talk-to-strangers-free" />} />
            <Route path="/anonymous-video-chat-no-signup" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="anonymous-video-chat-no-signup" />} />
            <Route path="/gender-filter-video-chat" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="gender-filter-video-chat" />} />
            <Route path="/mobile-video-chat" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="mobile-video-chat" />} />
            <Route path="/ai-video-chat" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="ai-video-chat" />} />
            <Route path="/adult-video-chat" element={<LandingPageVariant onStartChat={(m) => startChat(m, true)} onlineCount={onlineCount} fixedSlug="adult-video-chat" />} />
            <Route path="/18-plus-video-chat-no-signup" element={<LandingPageVariant onStartChat={(m) => startChat(m, true)} onlineCount={onlineCount} fixedSlug="18-plus-video-chat-no-signup" />} />
            <Route path="/chamet-alternative" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="chamet-alternative" />} />
            <Route path="/dirtyroulette-alternative" element={<LandingPageVariant onStartChat={(m) => startChat(m, true)} onlineCount={onlineCount} fixedSlug="dirtyroulette-alternative" />} />
            {/* Regional Chat Rooms */}
            <Route path="/chat/india" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="chat/india" />} />
            <Route path="/random-video-chat-delhi" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="random-video-chat-delhi" />} />
            <Route path="/random-video-chat-mumbai" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="random-video-chat-mumbai" />} />
            <Route path="/random-video-chat-bangalore" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="random-video-chat-bangalore" />} />
            <Route path="/random-video-chat-dhaka" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="random-video-chat-dhaka" />} />
            <Route path="/random-video-chat-karachi" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="random-video-chat-karachi" />} />
            <Route path="/random-video-chat-kathmandu" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="random-video-chat-kathmandu" />} />
            <Route path="/random-video-chat-colombo" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} fixedSlug="random-video-chat-colombo" />} />
            <Route path="/:slug" element={<LandingPageVariant onStartChat={startChat} onlineCount={onlineCount} />} />
            <Route path="/*" element={
              mode === 'landing' ? (
                <LandingPage 
                  onStartChat={startChat} 
                  onlineCount={onlineCount}
                  settings={settings} 
                  onOpenPrefs={() => setIsPrefsOpen(true)}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                  onUpdateInterests={(interests) => updateSettings({ interests })}
                  isBlurred={isVideoBlurred}
                  onToggleBlur={() => {
                    setIsVideoBlurred(prev => {
                      const next = !prev;
                      updateSettings({ matchBlur: next });
                      return next;
                    });
                  }}
                  onToggleAdultRoom={(enabled) => {
                    updateSettings({ adultRoom: enabled, ...(enabled ? { matchBlur: true } : {}) });
                    if (enabled) setIsVideoBlurred(true);
                  }}
                />
              ) : mode === 'text' ? (
                <div className="text-chat-layout">
                  <ChatBox
                    messages={chat.messages}
                    connectionStatus={connectionStatus}
                    onSendMessage={handleSendMessage}
                    onNext={handleNext}
                    onStart={() => startChat('text')}
                    mode="text"
                    isStrangerTyping={chat.isStrangerTyping}
                    onTyping={() => callChannelRef.current?.sendTyping()}
                    onStopTyping={() => callChannelRef.current?.sendStopTyping()}
                    partnerProfile={partnerProfile}
                    onOpenPreferences={() => setIsPrefsOpen(true)}
                    onOpenAI={() => setIsAIOpen(true)}
                    onReportStranger={() => setIsReportOpen(true)}
                    disableGlobalEsc={anyModalOpen}
                    searchStep={searchStep}
                    onBrowseLounge={() => { void handleStop(); navigate('/lounge'); }}
                    miniGameState={miniGameState}
                    miniGamePickerOpen={miniGamePickerOpen}
                    onToggleMiniGamePicker={handleToggleMiniGamePicker}
                    onStartMiniGame={handleStartMiniGame}
                    onAcceptMiniGame={handleAcceptMiniGame}
                    onMiniGameEvent={handleMiniGameSendEvent}
                    onMiniGameLocalMove={handleMiniGameLocalMove}
                    onCloseMiniGame={handleCloseMiniGame}
                  />
                </div>
              ) : (
                <div className="ow-video-workspace">
                  <div className="ow-video-pane">
                    <VideoGrid
                      localStream={media.localStream}
                      remoteStream={remoteStream}
                      connectionStatus={connectionStatus}
                      isMuted={media.isMuted}
                      isVideoOff={media.isVideoOff}
                      facingMode={media.facingMode}
                      partnerProfile={partnerProfile}
                      searchStep={searchStep}
                      onFlipCamera={handleFlipCamera}
                      onReportStranger={() => setIsReportOpen(true)}
                      onOpenSafety={() => navigate('/safety')}
                      onOpenPrefs={() => setIsPrefsOpen(true)}
                      onNext={handleNext}
                      onStart={() => startChat('video')}
                      mediaError={mediaError}
                      onSwitchToText={() => startChat('text')}
                      isBlurred={isVideoBlurred}
                      onToggleBlur={() => setIsVideoBlurred(prev => !prev)}
                      onAddFriend={handleAddCurrentPartnerAsFriend}
                      isFriend={Boolean(partnerProfile?.publicId && friendPublicIds.has(partnerProfile.publicId))}
                      onSendReaction={(reaction) => {
                        callChannelRef.current?.sendReaction(reaction);
                        setIncomingReaction({ id: Date.now(), type: reaction });
                        if (soundEnabledRef.current) playReactionSound(reaction);
                      }}
                      incomingReaction={incomingReaction}
                      adultRoom={Boolean(settings.adultRoom)}
                      connectionQuality={connectionQuality}
                      onBrowseLounge={() => { void handleStop(); navigate('/lounge'); }}
                    />
                  </div>

                  {/* Classic Omegle right-side chat column (always visible inline on mobile below video) */}
                  <div className="ow-chat-pane">
                    <ControlsBar
                      connectionStatus={connectionStatus}
                      isMuted={media.isMuted}
                      isVideoOff={media.isVideoOff}
                      onStart={() => startChat('video')}
                      onStop={handleStop}
                      onNext={handleNext}
                      onToggleMute={media.toggleMute}
                      onToggleVideo={media.toggleVideo}
                      onOpenSettings={() => setIsSettingsOpen(true)}
                      onOpenPrefs={() => setIsPrefsOpen(true)}
                      onFlipCamera={handleFlipCamera}
                      onOpenAI={() => setIsAIOpen(true)}
                    />
                    <ChatBox
                      messages={chat.messages}
                      connectionStatus={connectionStatus}
                      onSendMessage={handleSendMessage}
                      onNext={handleNext}
                      onStart={() => startChat('video')}
                      mode="video"
                      isStrangerTyping={chat.isStrangerTyping}
                      onTyping={() => callChannelRef.current?.sendTyping()}
                      onStopTyping={() => callChannelRef.current?.sendStopTyping()}
                      partnerProfile={partnerProfile}
                      onOpenPreferences={() => setIsPrefsOpen(true)}
                      onOpenAI={() => setIsAIOpen(true)}
                      onReportStranger={() => setIsReportOpen(true)}
                      disableGlobalEsc={anyModalOpen}
                      searchStep={searchStep}
                      onBrowseLounge={() => { void handleStop(); navigate('/lounge'); }}
                      miniGameState={miniGameState}
                      miniGamePickerOpen={miniGamePickerOpen}
                      onToggleMiniGamePicker={handleToggleMiniGamePicker}
                      onStartMiniGame={handleStartMiniGame}
                      onAcceptMiniGame={handleAcceptMiniGame}
                      onMiniGameEvent={handleMiniGameSendEvent}
                      onMiniGameLocalMove={handleMiniGameLocalMove}
                      onCloseMiniGame={handleCloseMiniGame}
                    />
                  </div>
                </div>
              )
            } />
          </Routes>

          <Footer onOpenPage={openPage} />
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            settings={settings}
            activeStream={media.localStream}
            onSaveSettings={(nextSettings) => {
              const deviceChanged =
                (nextSettings.videoDeviceId || '') !== (settings.videoDeviceId || '') ||
                (nextSettings.audioDeviceId || '') !== (settings.audioDeviceId || '');
              updateSettings(nextSettings);
              if (deviceChanged && mode === 'video' && media.localStream) {
                void media.startMedia(nextSettings, { forceRestart: true }).then((result) => {
                  if (result.stream) {
                    localStreamRef.current = result.stream;
                    const newVideo = result.stream.getVideoTracks()[0];
                    const videoSender = webrtc.getVideoSender();
                    if (newVideo && videoSender) {
                      videoSender.replaceTrack(newVideo).catch(() => {});
                    }
                    const newAudio = result.stream.getAudioTracks()[0];
                    const audioSender = webrtc.getAudioSender();
                    if (newAudio && audioSender) {
                      audioSender.replaceTrack(newAudio).catch(() => {});
                    }
                  }
                });
              }
            }}
          />
          <PreferencesModal isOpen={isPrefsOpen} onClose={() => setIsPrefsOpen(false)}
            settings={settings} onSave={updateSettings} />
          <ReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)}
            onSubmitReport={(reason) => {
              realtime.sendReport(reason);
              handleNext();
            }} />
          <AIIcebreakersModal
            isOpen={isAIOpen}
            onClose={() => setIsAIOpen(false)}
            onSendToChat={(text) => {
              handleSendMessage(text);
              setIsAIOpen(false);
            }}
          />
          <ProfileModal
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            profile={social.profile}
            settings={settings}
            onSave={(profilePatch, settingsPatch) => {
              social.updateProfile(profilePatch);
              updateSettings(settingsPatch);
            }}
          />
        </React.Suspense>
      </main>

      <InviteToast
        invite={incomingInvite}
        onAccept={handleAcceptInvite}
        onDecline={handleDeclineInvite}
      />
      {!ageConfirmed && <AgeGateModal onConfirm={handleAgeConfirm} />}
      <PWAInstallPrompt />

      <style>{`
        /* ── Text chat (centered responsive column) ────────── */
        .text-chat-layout {
          display: flex;
          justify-content: center;
          width: 100%;
          max-width: 780px;
          margin: 1.25rem auto;
          height: min(calc(100dvh - var(--header-height, 60px) - var(--safe-top, 0px) - 2.5rem), 780px);
          min-height: 420px;
          padding: 0 1rem;
        }

        @media (max-width: 640px) {
          .text-chat-layout {
            margin: 0;
            padding: 0;
            height: calc(100dvh - var(--header-height, 60px) - var(--safe-top, 0px));
            min-height: 0;
          }
        }

        /* ── Classic Omegle Video Chat Workspace ───────────────────
           Desktop (>1024px): Stacked Stranger + You left, wide Chat right
           Tablet/Mobile (<=1024px): Videos top, inline Toolbar + Chat below
           Short Landscape (<=500px tall): Stacked Videos left, Chat right
           ────────────────────────────────────────────────────────── */
        .ow-video-workspace {
          display: grid;
          grid-template-columns: clamp(320px, 34vw, 480px) minmax(0, 1fr);
          gap: 12px;
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
          padding: 12px 16px;
          height: calc(100dvh - var(--header-height, 60px) - var(--safe-top, 0px));
          min-height: 0;
          overflow: hidden;
        }

        .ow-video-pane {
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 0;
          height: 100%;
        }

        .ow-chat-pane {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
          min-height: 0;
          height: 100%;
        }

        @media (min-width: 1441px) {
          .ow-video-workspace {
            grid-template-columns: clamp(380px, 32vw, 520px) minmax(0, 1fr);
          }
        }

        @media (max-width: 1024px) {
          .ow-video-workspace {
            display: flex;
            flex-direction: column;
            gap: 0;
            padding: 0;
            height: calc(100dvh - var(--header-height, 60px) - var(--safe-top, 0px));
            max-width: 100%;
          }

          .ow-video-pane {
            height: clamp(190px, 41dvh, 360px);
            flex-shrink: 0;
            padding: 0;
          }

          .ow-chat-pane {
            flex: 1;
            min-height: 0;
            gap: 0;
            height: auto;
          }
        }

        @media (max-width: 1024px) and (min-width: 701px) {
          .ow-video-pane {
            padding: 8px 8px 6px;
            height: clamp(230px, 40dvh, 360px);
          }
        }

        /* When soft keyboard shrinks portrait phone viewport height */
        @media (max-width: 700px) and (max-height: 540px) {
          .ow-video-pane {
            height: 150px;
          }
        }

        @media (max-height: 500px) and (orientation: landscape) {
          .ow-video-workspace {
            display: grid;
            grid-template-columns: minmax(210px, 42%) minmax(0, 1fr);
            gap: 8px;
            padding: 6px max(8px, var(--safe-right)) 6px max(8px, var(--safe-left));
            height: calc(100dvh - var(--header-height, 60px) - var(--safe-top, 0px));
          }

          .ow-video-pane {
            height: 100%;
            padding: 0;
          }

          .ow-chat-pane {
            height: 100%;
            gap: 6px;
          }
        }
      `}</style>
    </div>
  );
};
