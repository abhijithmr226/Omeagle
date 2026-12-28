export type ChatMode = 'landing' | 'video' | 'text';
export type ConnectionStatus = 'idle' | 'searching' | 'connecting' | 'connected' | 'disconnected' | 'timed-out';
export type ThemeMode = 'light' | 'dark';

export interface ChatMessage {
  id: string;
  sender: 'you' | 'stranger' | 'system';
  text: string;
  timestamp: string;
}

export interface UserSettings {
  videoDeviceId?: string;
  audioDeviceId?: string;
  country?: string;
  gender?: string;
  interests?: string[];
  preferredGender?: string;
  preferredCountries?: string[];
  soundEnabled?: boolean;
  matchBlur?: boolean;
  adultRoom?: boolean;
}

export interface PartnerProfile {
  publicId?: string;
  displayName?: string;
  avatarColor?: string;
  country?: string;
  gender?: string;
  interests?: string[];
}

export interface UserProfile {
  displayName: string;
  bio: string;
  avatarColor: string;
  discoverable: boolean;
}

export interface LoungeUser {
  publicId: string;
  displayName: string;
  bio: string;
  avatarColor: string;
  country?: string;
  gender?: string;
  interests: string[];
  inRoom: boolean;
}

export interface MatchHistoryItem {
  id: string;
  partnerPublicId?: string;
  displayName: string;
  avatarColor: string;
  country?: string;
  gender?: string;
  interests: string[];
  mode: 'video' | 'text';
  matchedAt: string;
  durationSec: number;
}

export interface FriendEntry {
  id: string;
  publicId?: string;
  displayName: string;
  avatarColor: string;
  country?: string;
  gender?: string;
  interests: string[];
  note?: string;
  addedAt: string;
}

export interface IncomingInvite {
  inviteId: string;
  fromPublicId: string;
  fromName: string;
  fromAvatarColor: string;
  fromCountry?: string;
  mode: 'video' | 'text';
  expiresAt: number;
}

export type LiveReactionType = 'heart' | 'wave' | 'laugh' | 'clap' | 'fire' | 'sparkles';

export type MiniGameType = 'rps' | 'ttt' | 'wyr';
export type MiniGameAction = 'invite' | 'accept' | 'move' | 'reset' | 'close';

export interface MiniGameEvent {
  game: MiniGameType;
  action: MiniGameAction;
  value?: string | number;
  round?: number;
}
