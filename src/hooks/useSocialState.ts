import { useState, useCallback, useEffect } from 'react';
import type { FriendEntry, MatchHistoryItem, PartnerProfile, UserProfile } from '../types/chat';

const PROFILE_KEY = 'omeagle_profile_v1';
const HISTORY_KEY = 'omeagle_history_v1';
const FRIENDS_KEY = 'omeagle_friends_v1';
const MAX_HISTORY = 60;

export const AVATAR_COLORS = [
  '#2563EB',
  '#7C3AED',
  '#059669',
  '#DC2626',
  '#EA580C',
  '#0891B2',
  '#DB2777',
  '#4F46E5',
];

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Guest',
  bio: '',
  avatarColor: '#2563EB',
  discoverable: true,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota or privacy-mode errors
  }
}

export function useSocialState() {
  const [profile, setProfile] = useState<UserProfile>(() => ({
    ...DEFAULT_PROFILE,
    ...readJson<Partial<UserProfile>>(PROFILE_KEY, {}),
  }));

  const [history, setHistory] = useState<MatchHistoryItem[]>(() =>
    readJson<MatchHistoryItem[]>(HISTORY_KEY, [])
  );

  const [friends, setFriends] = useState<FriendEntry[]>(() =>
    readJson<FriendEntry[]>(FRIENDS_KEY, [])
  );

  useEffect(() => {
    writeJson(PROFILE_KEY, profile);
  }, [profile]);

  useEffect(() => {
    writeJson(HISTORY_KEY, history);
  }, [history]);

  useEffect(() => {
    writeJson(FRIENDS_KEY, friends);
  }, [friends]);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile(prev => ({
      ...prev,
      ...patch,
      displayName: (patch.displayName ?? prev.displayName).trim().slice(0, 24) || 'Guest',
      bio: (patch.bio ?? prev.bio).trim().slice(0, 120),
    }));
  }, []);

  const addHistoryItem = useCallback((
    partner: PartnerProfile | null | undefined,
    mode: 'video' | 'text',
    durationSec = 0
  ): string => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const item: MatchHistoryItem = {
      id,
      partnerPublicId: partner?.publicId,
      displayName: partner?.displayName || 'Stranger',
      avatarColor: partner?.avatarColor || '#4F46E5',
      country: partner?.country,
      gender: partner?.gender,
      interests: partner?.interests || [],
      mode,
      matchedAt: new Date().toISOString(),
      durationSec,
    };
    setHistory(prev => [item, ...prev].slice(0, MAX_HISTORY));
    return id;
  }, []);

  const updateHistoryDuration = useCallback((id: string, durationSec: number) => {
    if (!id || durationSec <= 0) return;
    setHistory(prev =>
      prev.map(item => (item.id === id ? { ...item, durationSec } : item))
    );
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const removeHistoryItem = useCallback((id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  }, []);

  const addFriend = useCallback((entry: {
    publicId?: string;
    displayName: string;
    avatarColor?: string;
    country?: string;
    gender?: string;
    interests?: string[];
    note?: string;
  }) => {
    setFriends(prev => {
      if (entry.publicId && prev.some(f => f.publicId === entry.publicId)) {
        return prev;
      }
      const next: FriendEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        publicId: entry.publicId,
        displayName: entry.displayName || 'Friend',
        avatarColor: entry.avatarColor || '#2563EB',
        country: entry.country,
        gender: entry.gender,
        interests: entry.interests || [],
        note: entry.note,
        addedAt: new Date().toISOString(),
      };
      return [next, ...prev];
    });
  }, []);

  const removeFriend = useCallback((id: string) => {
    setFriends(prev => prev.filter(f => f.id !== id));
  }, []);

  const updateFriendNote = useCallback((id: string, note: string) => {
    setFriends(prev => prev.map(f => (f.id === id ? { ...f, note: note.slice(0, 140) } : f)));
  }, []);

  return {
    profile,
    updateProfile,
    history,
    addHistoryItem,
    updateHistoryDuration,
    clearHistory,
    removeHistoryItem,
    friends,
    addFriend,
    removeFriend,
    updateFriendNote,
  };
}
