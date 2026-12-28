import { realtime } from './realtime';
import { getCurrentUserId } from '../lib/auth';
import type { LiveReactionType, MiniGameEvent, PartnerProfile } from '../types/chat';

export interface CallChannelCallbacks {
  onOffer: (offer: RTCSessionDescriptionInit, senderId: string) => void;
  onAnswer: (answer: RTCSessionDescriptionInit, senderId: string) => void;
  onIceCandidate: (candidate: RTCIceCandidateInit, senderId: string) => void;
  onStrangerDisconnected: () => void;
  onStrangerTyping: () => void;
  onStrangerStopTyping: () => void;
  onReceiveMessage: (text: string) => void;
  onChannelStatus?: (status: string) => void;
  onReaction?: (reaction: LiveReactionType) => void;
  onGameEvent?: (event: MiniGameEvent) => void;
  onFriendRequest?: (profile: PartnerProfile) => void;
  onFriendAccepted?: (profile: PartnerProfile) => void;
}

export interface CallChannel {
  sendOffer: (offer: RTCSessionDescriptionInit) => Promise<void>;
  sendAnswer: (answer: RTCSessionDescriptionInit) => Promise<void>;
  sendIceCandidate: (candidate: RTCIceCandidateInit) => Promise<void>;
  sendDisconnect: () => Promise<void>;
  sendTyping: () => Promise<void>;
  sendStopTyping: () => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
  sendReaction: (reaction: LiveReactionType) => void;
  sendGameEvent: (event: MiniGameEvent) => void;
  sendFriendRequest: () => void;
  acceptFriendRequest: () => void;
  cleanup: () => void;
}

export function createCallChannel(callId: string, callbacks: CallChannelCallbacks): CallChannel {
  const userId = getCurrentUserId();
  const processedSignalIds = new Set<string>();
  const processedMessageIds = new Set<string>();

  const unregister = realtime.registerRoom(callId, {
    onOffer: (offer, senderId, signalId) => {
      if (userId && senderId === userId) return;
      if (signalId && processedSignalIds.has(signalId)) return;
      if (signalId) processedSignalIds.add(signalId);
      callbacks.onOffer(offer, senderId);
    },
    onAnswer: (answer, senderId, signalId) => {
      if (userId && senderId === userId) return;
      if (signalId && processedSignalIds.has(signalId)) return;
      if (signalId) processedSignalIds.add(signalId);
      callbacks.onAnswer(answer, senderId);
    },
    onIceCandidate: (candidate, senderId, signalId) => {
      if (userId && senderId === userId) return;
      if (signalId && processedSignalIds.has(signalId)) return;
      if (signalId) processedSignalIds.add(signalId);
      callbacks.onIceCandidate(candidate, senderId);
    },
    onStrangerDisconnected: () => {
      callbacks.onStrangerDisconnected();
    },
    onStrangerTyping: () => {
      callbacks.onStrangerTyping();
    },
    onStrangerStopTyping: () => {
      callbacks.onStrangerStopTyping();
    },
    onReceiveMessage: (text, msgId) => {
      if (msgId && processedMessageIds.has(msgId)) return;
      if (msgId) processedMessageIds.add(msgId);
      callbacks.onReceiveMessage(text);
    },
    onReaction: callbacks.onReaction,
    onGameEvent: callbacks.onGameEvent,
    onFriendRequest: callbacks.onFriendRequest,
    onFriendAccepted: callbacks.onFriendAccepted,
  });

  queueMicrotask(() => {
    callbacks.onChannelStatus?.('SUBSCRIBED');
  });

  return {
    sendOffer: async (offer: RTCSessionDescriptionInit) => {
      realtime.send({ type: 'signal:offer', offer });
    },
    sendAnswer: async (answer: RTCSessionDescriptionInit) => {
      realtime.send({ type: 'signal:answer', answer });
    },
    sendIceCandidate: async (candidate: RTCIceCandidateInit) => {
      realtime.send({ type: 'signal:ice', candidate });
    },
    sendDisconnect: async () => {
      realtime.send({ type: 'room:leave' });
    },
    sendTyping: async () => {
      realtime.send({ type: 'chat:typing' });
    },
    sendStopTyping: async () => {
      realtime.send({ type: 'chat:stop-typing' });
    },
    sendMessage: async (text: string) => {
      realtime.send({ type: 'chat:message', text });
    },
    sendReaction: (reaction: LiveReactionType) => {
      realtime.sendReaction(reaction);
    },
    sendGameEvent: (event: MiniGameEvent) => {
      realtime.sendGameEvent(event);
    },
    sendFriendRequest: () => {
      realtime.sendFriendRequest();
    },
    acceptFriendRequest: () => {
      realtime.acceptFriendRequest();
    },
    cleanup: () => {
      unregister();
    },
  };
}
