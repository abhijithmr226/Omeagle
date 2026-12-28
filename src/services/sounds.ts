/**
 * Sound effects for Omeagle using the Web Audio API.
 * Uses programmatically generated tones — no external files needed.
 */
import type { LiveReactionType } from '../types/chat';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  return audioCtx;
}

async function ensureReady(): Promise<AudioContext | null> {
  try {
    const ctx = getCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.25,
  type: OscillatorType = 'sine',
  endFreq?: number
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.02, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.04);
}

/**
 * Play a pleasant 3-tone "match found" chime (rising C major chord).
 */
export async function playMatchFound(): Promise<void> {
  const ctx = await ensureReady();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.22, 0.34, 'sine');
  playTone(ctx, 659.25, 0.16, 0.28, 0.34, 'sine');
  playTone(ctx, 783.99, 0.32, 0.36, 0.36, 'sine');
}

/**
 * Play a soft single-tone "message received" ping.
 */
export async function playMessageReceived(): Promise<void> {
  const ctx = await ensureReady();
  if (!ctx) return;
  playTone(ctx, 880, 0, 0.18, 0.18, 'sine');
}

/**
 * Play a warm "stranger is live" chime when WebRTC actually connects.
 */
export async function playStrangerConnected(): Promise<void> {
  const ctx = await ensureReady();
  if (!ctx) return;
  playTone(ctx, 698.46, 0, 0.18, 0.24, 'triangle');
  playTone(ctx, 880.0, 0.13, 0.3, 0.26, 'triangle');
}

/**
 * Play distinct joyful Web Audio sound effects for each full-screen reaction.
 */
export async function playReactionSound(reaction: LiveReactionType): Promise<void> {
  const ctx = await ensureReady();
  if (!ctx) return;
  switch (reaction) {
    case 'heart':
      playTone(ctx, 587.33, 0, 0.16, 0.22, 'sine', 783.99);
      playTone(ctx, 880, 0.09, 0.26, 0.24, 'sine');
      break;
    case 'fire':
      playTone(ctx, 260, 0, 0.16, 0.2, 'sawtooth', 620);
      playTone(ctx, 520, 0.06, 0.22, 0.14, 'triangle', 920);
      break;
    case 'wave':
      playTone(ctx, 523.25, 0, 0.12, 0.18, 'triangle');
      playTone(ctx, 659.25, 0.1, 0.12, 0.18, 'triangle');
      playTone(ctx, 523.25, 0.2, 0.16, 0.16, 'triangle');
      break;
    case 'laugh':
      playTone(ctx, 640, 0, 0.09, 0.18, 'sine', 860);
      playTone(ctx, 720, 0.1, 0.09, 0.18, 'sine', 960);
      playTone(ctx, 800, 0.2, 0.12, 0.16, 'sine', 1040);
      break;
    case 'clap':
      playTone(ctx, 320, 0, 0.08, 0.22, 'triangle', 140);
      playTone(ctx, 420, 0.09, 0.08, 0.22, 'triangle', 180);
      playTone(ctx, 520, 0.18, 0.1, 0.2, 'triangle', 240);
      break;
    case 'sparkles':
      playTone(ctx, 1046.5, 0, 0.14, 0.15, 'sine');
      playTone(ctx, 1318.5, 0.06, 0.14, 0.15, 'sine');
      playTone(ctx, 1567.98, 0.12, 0.2, 0.16, 'sine');
      playTone(ctx, 2093, 0.18, 0.24, 0.12, 'sine');
      break;
  }
}

/**
 * Play crisp sound cues for live two-player mini-games.
 */
export async function playGameSound(event: 'start' | 'move' | 'win' | 'lose' | 'draw'): Promise<void> {
  const ctx = await ensureReady();
  if (!ctx) return;
  switch (event) {
    case 'start':
      playTone(ctx, 440, 0, 0.12, 0.2, 'triangle');
      playTone(ctx, 554.37, 0.1, 0.14, 0.2, 'triangle');
      playTone(ctx, 659.25, 0.2, 0.22, 0.22, 'triangle');
      break;
    case 'move':
      playTone(ctx, 540, 0, 0.09, 0.16, 'sine', 680);
      break;
    case 'win':
      playTone(ctx, 523.25, 0, 0.12, 0.24, 'triangle');
      playTone(ctx, 659.25, 0.1, 0.12, 0.24, 'triangle');
      playTone(ctx, 783.99, 0.2, 0.14, 0.26, 'triangle');
      playTone(ctx, 1046.5, 0.3, 0.32, 0.28, 'sine');
      break;
    case 'lose':
      playTone(ctx, 392, 0, 0.16, 0.18, 'sine', 311.13);
      playTone(ctx, 293.66, 0.15, 0.26, 0.18, 'sine', 246.94);
      break;
    case 'draw':
      playTone(ctx, 440, 0, 0.14, 0.18, 'triangle');
      playTone(ctx, 440, 0.16, 0.18, 0.18, 'triangle');
      break;
  }
}

/**
 * Trigger haptic vibration on mobile devices (if supported).
 */
export function triggerHaptic(type: 'light' | 'medium' | 'heavy' | 'match' = 'light'): void {
  if (typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator) {
    try {
      if (type === 'light') navigator.vibrate(25);
      else if (type === 'medium') navigator.vibrate(50);
      else if (type === 'heavy') navigator.vibrate(80);
      else if (type === 'match') navigator.vibrate([40, 60, 80]);
    } catch {
      // ignore
    }
  }
}

/**
 * Play a quick swipe swoosh sound for match transitions.
 */
export async function playSwipeSwoosh(): Promise<void> {
  const ctx = await ensureReady();
  if (!ctx) return;
  playTone(ctx, 420, 0, 0.15, 0.18, 'sine', 150);
  triggerHaptic('light');
}

/**
 * Play a soft downward chime when a stranger disconnects.
 */
export async function playStrangerDisconnected(): Promise<void> {
  const ctx = await ensureReady();
  if (!ctx) return;
  playTone(ctx, 440.0, 0, 0.18, 0.2, 'sine');
  playTone(ctx, 349.23, 0.12, 0.25, 0.2, 'sine');
}

/**
 * Resume AudioContext after user gesture (required by browsers).
 */
export function unlockAudio(): void {
  try {
    const ctx = getCtx();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
  } catch {
    // ignore
  }
}
