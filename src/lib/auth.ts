import { realtime } from '../services/realtime';

/**
 * Ephemeral session helpers — zero database, zero accounts.
 * User IDs live purely in memory for the current WebSocket connection.
 */

export function getCurrentUserId(): string | null {
  return realtime.getUserId();
}

export async function getOnlineCount(): Promise<number> {
  if (realtime.isConnected()) {
    return realtime.getCurrentOnlineCount();
  }
  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      const data = await res.json();
      const count = Number(data?.online);
      if (Number.isFinite(count) && count >= 1) return count;
    }
  } catch {
    // Fallback to cached count
  }
  return realtime.getCurrentOnlineCount();
}

export function subscribeOnlineCount(cb: (count: number) => void): () => void {
  return realtime.subscribeOnlineCount(cb);
}
