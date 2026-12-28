import type {
  IncomingInvite,
  LiveReactionType,
  LoungeUser,
  MiniGameEvent,
  PartnerProfile,
  UserProfile,
  UserSettings,
} from '../types/chat';

export type MatchHandler = (data: {
  roomId: string;
  mode: 'video' | 'text';
  initiator: boolean;
  partnerProfile?: PartnerProfile | null;
}) => void;

export interface LoungeSnapshot {
  users: LoungeUser[];
  interestCounts: Record<string, number>;
}

export interface RoomEventHandlers {
  onOffer: (offer: RTCSessionDescriptionInit, senderId: string, signalId?: string) => void;
  onAnswer: (answer: RTCSessionDescriptionInit, senderId: string, signalId?: string) => void;
  onIceCandidate: (candidate: RTCIceCandidateInit, senderId: string, signalId?: string) => void;
  onStrangerDisconnected: () => void;
  onStrangerTyping: () => void;
  onStrangerStopTyping: () => void;
  onReceiveMessage: (text: string, msgId?: string) => void;
  onReaction?: (reaction: LiveReactionType) => void;
  onGameEvent?: (event: MiniGameEvent) => void;
  onFriendRequest?: (profile: PartnerProfile) => void;
  onFriendAccepted?: (profile: PartnerProfile) => void;
}

class RealtimeClient {
  private ws: WebSocket | null = null;
  private userId: string | null = null;
  private publicId: string | null = null;
  private onlineCount = 1;
  private loungeUsers: LoungeUser[] = [];
  private interestCounts: Record<string, number> = {};
  private lastProfilePayload: { profile?: UserProfile; preferences?: Partial<UserSettings> } | null = null;

  private reconnectDelay = 1000;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private connecting = false;
  private pendingMessages: string[] = [];

  private onlineListeners = new Set<(count: number) => void>();
  private loungeListeners = new Set<(snapshot: LoungeSnapshot) => void>();
  private matchListeners = new Set<MatchHandler>();
  private inviteListeners = new Set<(invite: IncomingInvite) => void>();
  private inviteStatusListeners = new Set<(status: { type: 'sent' | 'declined' | 'unavailable'; id?: string }) => void>();
  private errorListeners = new Set<(message: string) => void>();
  private roomHandlers = new Map<string, RoomEventHandlers>();
  private earlyRoomSignals = new Map<string, Array<{
    type: 'offer' | 'answer' | 'ice';
    payload: unknown;
    senderId: string;
    signalId?: string;
    ts: number;
  }>>();

  private getWsUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  }

  connect(): void {
    if (typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    if (this.connecting) return;
    this.connecting = true;

    try {
      const ws = new WebSocket(this.getWsUrl());
      this.ws = ws;

      ws.onopen = () => {
        this.connecting = false;
        this.reconnectDelay = 1000;
        if (this.lastProfilePayload) {
          ws.send(JSON.stringify({ type: 'profile:update', ...this.lastProfilePayload }));
        }
        this.flushPending();
        this.startPing();
      };

      ws.onmessage = (event) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(event.data));
        } catch {
          return;
        }
        this.handleMessage(msg);
      };

      ws.onclose = () => {
        this.connecting = false;
        this.ws = null;
        this.stopPing();
        for (const handler of this.roomHandlers.values()) {
          handler.onStrangerDisconnected();
        }
        this.scheduleReconnect();
      };

      ws.onerror = () => {
        // Close event handles reconnect cleanly
      };
    } catch {
      this.connecting = false;
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer || typeof window === 'undefined') return;
    const delay = this.reconnectDelay;
    this.reconnectDelay = Math.min(this.reconnectDelay * 1.8, 8000);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private startPing(): void {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      this.send({ type: 'ping' });
    }, 20_000);
  }

  private stopPing(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private flushPending(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    while (this.pendingMessages.length > 0) {
      const frame = this.pendingMessages.shift();
      if (frame) {
        try {
          this.ws.send(frame);
        } catch {
          break;
        }
      }
    }
  }

  send(payload: Record<string, unknown>): void {
    if (typeof window === 'undefined') return;
    this.connect();
    const frame = JSON.stringify(payload);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(frame);
      } catch {
        this.pendingMessages.push(frame);
      }
    } else if (payload.type !== 'ping' && payload.type !== 'chat:typing' && payload.type !== 'chat:stop-typing') {
      if (this.pendingMessages.length < 30) {
        this.pendingMessages.push(frame);
      }
    }
  }

  private updateOnlineCount(count: unknown): void {
    const num = Number(count);
    if (!Number.isFinite(num) || num < 1) return;
    this.onlineCount = num;
    for (const cb of this.onlineListeners) {
      cb(num);
    }
  }

  private updateLounge(users: unknown, interestCounts: unknown): void {
    if (Array.isArray(users)) {
      this.loungeUsers = users as LoungeUser[];
    }
    if (interestCounts && typeof interestCounts === 'object') {
      this.interestCounts = interestCounts as Record<string, number>;
    }
    const snapshot: LoungeSnapshot = {
      users: this.loungeUsers,
      interestCounts: this.interestCounts,
    };
    for (const cb of this.loungeListeners) {
      cb(snapshot);
    }
  }

  private handleMessage(msg: Record<string, unknown>): void {
    const type = typeof msg.type === 'string' ? msg.type : '';

    switch (type) {
      case 'session:init': {
        if (typeof msg.userId === 'string') this.userId = msg.userId;
        if (typeof msg.publicId === 'string') this.publicId = msg.publicId;
        this.updateOnlineCount(msg.onlineCount);
        this.updateLounge(msg.loungeUsers, msg.interestCounts);
        break;
      }

      case 'pong': {
        this.updateOnlineCount(msg.onlineCount);
        break;
      }

      case 'presence:count': {
        this.updateOnlineCount(msg.count);
        if (msg.interestCounts && typeof msg.interestCounts === 'object') {
          this.interestCounts = msg.interestCounts as Record<string, number>;
        }
        break;
      }

      case 'lounge:update': {
        this.updateLounge(msg.users, msg.interestCounts);
        break;
      }

      case 'invite:incoming': {
        const invite = msg.invite as IncomingInvite | undefined;
        if (invite?.inviteId) {
          for (const cb of this.inviteListeners) cb(invite);
        }
        break;
      }

      case 'invite:sent': {
        for (const cb of this.inviteStatusListeners) {
          cb({ type: 'sent', id: String(msg.toPublicId ?? '') });
        }
        break;
      }

      case 'invite:declined': {
        for (const cb of this.inviteStatusListeners) {
          cb({ type: 'declined', id: String(msg.inviteId ?? '') });
        }
        break;
      }

      case 'invite:unavailable': {
        for (const cb of this.inviteStatusListeners) {
          cb({ type: 'unavailable', id: String(msg.toPublicId ?? '') });
        }
        break;
      }

      case 'match:found': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const mode = msg.mode === 'text' ? 'text' : 'video';
        const initiator = Boolean(msg.initiator);
        const partnerProfile = (msg.partnerProfile as PartnerProfile | null) ?? null;
        if (!roomId) return;
        for (const cb of this.matchListeners) {
          cb({ roomId, mode, initiator, partnerProfile });
        }
        break;
      }

      case 'partner:disconnected': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        handler?.onStrangerDisconnected();
        break;
      }

      case 'room:reaction': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        if (typeof msg.reaction === 'string') {
          handler?.onReaction?.(msg.reaction as LiveReactionType);
        }
        break;
      }

      case 'room:game': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        if (msg.event && typeof msg.event === 'object') {
          handler?.onGameEvent?.(msg.event as MiniGameEvent);
        }
        break;
      }

      case 'friend:request': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        if (msg.profile && typeof msg.profile === 'object') {
          handler?.onFriendRequest?.(msg.profile as PartnerProfile);
        }
        break;
      }

      case 'friend:accept': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        if (msg.profile && typeof msg.profile === 'object') {
          handler?.onFriendAccepted?.(msg.profile as PartnerProfile);
        }
        break;
      }

      case 'signal:offer': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        const senderId = String(msg.senderId ?? '');
        const signalId = typeof msg.signalId === 'string' ? msg.signalId : undefined;
        if (handler) {
          handler.onOffer(msg.offer as RTCSessionDescriptionInit, senderId, signalId);
        } else if (roomId) {
          this.bufferRoomSignal(roomId, 'offer', msg.offer, senderId, signalId);
        }
        break;
      }

      case 'signal:answer': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        const senderId = String(msg.senderId ?? '');
        const signalId = typeof msg.signalId === 'string' ? msg.signalId : undefined;
        if (handler) {
          handler.onAnswer(msg.answer as RTCSessionDescriptionInit, senderId, signalId);
        } else if (roomId) {
          this.bufferRoomSignal(roomId, 'answer', msg.answer, senderId, signalId);
        }
        break;
      }

      case 'signal:ice': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        const senderId = String(msg.senderId ?? '');
        const signalId = typeof msg.signalId === 'string' ? msg.signalId : undefined;
        if (handler) {
          handler.onIceCandidate(msg.candidate as RTCIceCandidateInit, senderId, signalId);
        } else if (roomId) {
          this.bufferRoomSignal(roomId, 'ice', msg.candidate, senderId, signalId);
        }
        break;
      }

      case 'chat:message': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        if (typeof msg.text === 'string') {
          handler?.onReceiveMessage(
            msg.text,
            typeof msg.msgId === 'string' ? msg.msgId : undefined
          );
        }
        break;
      }

      case 'chat:typing': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        handler?.onStrangerTyping();
        break;
      }

      case 'chat:stop-typing': {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId : '';
        const handler = roomId ? this.roomHandlers.get(roomId) : undefined;
        handler?.onStrangerStopTyping();
        break;
      }

      case 'error': {
        const message = typeof msg.message === 'string' ? msg.message : '';
        if (message) {
          for (const cb of this.errorListeners) cb(message);
        }
        break;
      }

      default:
        break;
    }
  }

  getUserId(): string | null {
    return this.userId;
  }

  getPublicId(): string | null {
    return this.publicId;
  }

  getCurrentOnlineCount(): number {
    return this.onlineCount;
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  syncProfile(profile: UserProfile, preferences: Partial<UserSettings>): void {
    this.lastProfilePayload = { profile, preferences };
    this.send({ type: 'profile:update', profile, preferences });
  }

  requestLoungeList(): void {
    this.send({ type: 'lounge:list' });
  }

  sendInvite(toPublicId: string, mode: 'video' | 'text'): void {
    this.send({ type: 'invite:send', toPublicId, mode });
  }

  acceptInvite(inviteId: string): void {
    this.send({ type: 'invite:accept', inviteId });
  }

  declineInvite(inviteId: string): void {
    this.send({ type: 'invite:decline', inviteId });
  }

  sendReaction(reaction: LiveReactionType): void {
    this.send({ type: 'room:reaction', reaction });
  }

  sendGameEvent(event: MiniGameEvent): void {
    this.send({ type: 'room:game', event });
  }

  sendFriendRequest(): void {
    this.send({ type: 'friend:request' });
  }

  acceptFriendRequest(): void {
    this.send({ type: 'friend:accept' });
  }

  subscribeOnlineCount(cb: (count: number) => void): () => void {
    this.onlineListeners.add(cb);
    this.connect();
    cb(this.onlineCount);
    return () => {
      this.onlineListeners.delete(cb);
    };
  }

  subscribeLounge(cb: (snapshot: LoungeSnapshot) => void): () => void {
    this.loungeListeners.add(cb);
    this.connect();
    cb({ users: this.loungeUsers, interestCounts: this.interestCounts });
    this.requestLoungeList();
    return () => {
      this.loungeListeners.delete(cb);
      if (this.loungeListeners.size === 0) {
        this.send({ type: 'lounge:unsubscribe' });
      }
    };
  }

  subscribeMatch(cb: MatchHandler): () => void {
    this.matchListeners.add(cb);
    this.connect();
    return () => {
      this.matchListeners.delete(cb);
    };
  }

  subscribeInvites(cb: (invite: IncomingInvite) => void): () => void {
    this.inviteListeners.add(cb);
    this.connect();
    return () => {
      this.inviteListeners.delete(cb);
    };
  }

  subscribeInviteStatus(cb: (status: { type: 'sent' | 'declined' | 'unavailable'; id?: string }) => void): () => void {
    this.inviteStatusListeners.add(cb);
    return () => {
      this.inviteStatusListeners.delete(cb);
    };
  }

  subscribeErrors(cb: (message: string) => void): () => void {
    this.errorListeners.add(cb);
    return () => {
      this.errorListeners.delete(cb);
    };
  }

  private bufferRoomSignal(
    roomId: string,
    type: 'offer' | 'answer' | 'ice',
    payload: unknown,
    senderId: string,
    signalId?: string
  ): void {
    const now = Date.now();
    // Prune stale buffers older than 6s
    for (const [key, list] of this.earlyRoomSignals.entries()) {
      const fresh = list.filter(item => now - item.ts < 6000);
      if (fresh.length === 0) this.earlyRoomSignals.delete(key);
      else this.earlyRoomSignals.set(key, fresh);
    }
    const bucket = this.earlyRoomSignals.get(roomId) || [];
    if (bucket.length < 40) {
      bucket.push({ type, payload, senderId, signalId, ts: now });
      this.earlyRoomSignals.set(roomId, bucket);
    }
  }

  registerRoom(roomId: string, handlers: RoomEventHandlers): () => void {
    this.roomHandlers.set(roomId, handlers);
    const buffered = this.earlyRoomSignals.get(roomId);
    if (buffered && buffered.length > 0) {
      this.earlyRoomSignals.delete(roomId);
      queueMicrotask(() => {
        if (this.roomHandlers.get(roomId) !== handlers) return;
        for (const item of buffered) {
          if (item.type === 'offer') {
            handlers.onOffer(item.payload as RTCSessionDescriptionInit, item.senderId, item.signalId);
          } else if (item.type === 'answer') {
            handlers.onAnswer(item.payload as RTCSessionDescriptionInit, item.senderId, item.signalId);
          } else {
            handlers.onIceCandidate(item.payload as RTCIceCandidateInit, item.senderId, item.signalId);
          }
        }
      });
    }
    return () => {
      if (this.roomHandlers.get(roomId) === handlers) {
        this.roomHandlers.delete(roomId);
      }
      this.earlyRoomSignals.delete(roomId);
    };
  }

  sendReport(reason: string): void {
    this.send({ type: 'report:submit', reason });
  }
}

export const realtime = new RealtimeClient();
