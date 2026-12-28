import { realtime } from './realtime';
import type { PartnerProfile } from '../types/chat';

export interface MatchResult {
  status: 'waiting' | 'matched';
  call_id?: string;
  partner_id?: string;
  initiator?: boolean;
  partner_profile?: PartnerProfile;
}

export interface QueuePreferences {
  country?: string;
  gender?: string;
  interests?: string[];
  preferredGender?: string;
  preferredCountries?: string[];
  adultRoom?: boolean;
}

export async function joinQueue(
  mode: 'video' | 'text',
  preferences?: QueuePreferences
): Promise<MatchResult> {
  realtime.send({
    type: 'queue:join',
    mode,
    preferences: preferences || {},
  });
  return { status: 'waiting' };
}

export async function leaveQueue(): Promise<void> {
  realtime.send({ type: 'queue:leave' });
}

export async function endCall(_callId?: string): Promise<void> {
  realtime.send({ type: 'room:leave' });
}

export const cleanupAfterSkip = endCall;
