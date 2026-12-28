import fs from 'fs';
import http from 'http';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  normalizePathname,
  getSeoMetaForPath,
} from './src/data/seoPages.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function injectSeoMeta(templateHtml: string, rawPath: string): string {
  const cleanPath = normalizePathname(rawPath);
  const meta = getSeoMetaForPath(cleanPath);
  const canonicalUrl = cleanPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${cleanPath}`;
  const lang = meta.lang || 'en';
  const dir = meta.dir || 'ltr';
  const escTitle = escapeHtml(meta.title);
  const escDesc = escapeHtml(meta.description);
  const escUrl = escapeHtml(canonicalUrl);
  const escOgImage = escapeHtml(DEFAULT_OG_IMAGE);
  const ogType = meta.ogType || 'website';
  const escKeywords = meta.keywords && meta.keywords.length > 0 ? escapeHtml(meta.keywords.join(', ')) : '';

  let html = templateHtml;

  html = html.replace(/<html\b[^>]*>/i, `<html lang="${escapeHtml(lang)}" dir="${dir}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escTitle}</title>`);
  html = html.replace(/<meta\s+name="title"\s+content="[^"]*"\s*\/?>/i, `<meta name="title" content="${escTitle}" />`);
  html = html.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${escDesc}" />`);
  if (escKeywords) {
    html = html.replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i, `<meta name="keywords" content="${escKeywords}" />`);
  }
  html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${escUrl}" />`);
  html = html.replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${ogType}" />`);
  html = html.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${escUrl}" />`);
  html = html.replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${escTitle}" />`);
  html = html.replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${escDesc}" />`);
  html = html.replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${escOgImage}" />`);
  html = html.replace(/<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:url" content="${escUrl}" />`);
  html = html.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${escTitle}" />`);
  html = html.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${escDesc}" />`);
  html = html.replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${escOgImage}" />`);
  html = html.replace(/<meta\s+itemprop="name"\s+content="[^"]*"\s*\/?>/i, `<meta itemprop="name" content="${escTitle}" />`);
  html = html.replace(/<meta\s+itemprop="description"\s+content="[^"]*"\s*\/?>/i, `<meta itemprop="description" content="${escDesc}" />`);

  if (cleanPath !== '/') {
    html = html
      .replace(/<!--\s*Structured Data:\s*FAQPage\s*-->\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i, '')
      .replace(/<!--\s*Structured Data:\s*BreadcrumbList\s*-->\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i, '');

    const graph: Array<Record<string, unknown>> = [
      {
        '@type': 'WebPage',
        name: meta.title,
        description: meta.description,
        url: canonicalUrl,
        inLanguage: lang,
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: meta.title.split('–')[0].trim(), item: canonicalUrl },
        ],
      },
    ];
    if (meta.faqs && meta.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: meta.faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }
    const jsonLdTag = `<script type="application/ld+json" data-omeagle-ssr-seo="true">${serializeJsonLd({
      '@context': 'https://schema.org',
      '@graph': graph,
    })}</script>\n  </head>`;
    html = html.replace(/<\/head>/i, jsonLdTag);
  }

  return html;
}

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

const MAX_PAYLOAD_BYTES = 64 * 1024;
const MAX_CHAT_LENGTH = 2000;
const MAX_INTERESTS = 15;
const MAX_INTEREST_LEN = 30;
const MAX_COUNTRIES = 15;
const MAX_DISPLAY_NAME_LEN = 24;
const MAX_BIO_LEN = 120;
const MAX_MSGS_PER_WINDOW = 100;
const RATE_WINDOW_MS = 10_000;
const MAX_CHAT_PER_WINDOW = 15;
const CHAT_WINDOW_MS = 5_000;
const HEARTBEAT_INTERVAL_MS = 25_000;
const INVITE_TTL_MS = 25_000;

const ALLOWED_MODES = new Set(['video', 'text']);
const ALLOWED_GENDERS = new Set(['', 'male', 'female', 'other']);
const ALLOWED_REPORT_REASONS = new Set(['nsfw', 'harassment', 'spam', 'underage', 'other']);
const ALLOWED_REACTIONS = new Set(['heart', 'wave', 'laugh', 'clap', 'fire', 'sparkles']);
const ALLOWED_GAMES = new Set(['rps', 'ttt', 'wyr']);
const ALLOWED_GAME_ACTIONS = new Set(['invite', 'accept', 'move', 'reset', 'close']);
const ALLOWED_AVATAR_COLORS = new Set([
  '#2563EB', '#7C3AED', '#059669', '#DC2626', '#EA580C', '#0891B2', '#DB2777', '#4F46E5',
]);

type ChatMode = 'video' | 'text';

interface NormalizedPreferences {
  country: string;
  gender: string;
  interests: string[];
  preferredGender: string;
  preferredCountries: string[];
  adultRoom: boolean;
}

interface PublicProfileData {
  displayName: string;
  bio: string;
  avatarColor: string;
  discoverable: boolean;
}

interface PartnerProfile {
  publicId: string;
  displayName: string;
  avatarColor: string;
  country?: string;
  gender?: string;
  interests?: string[];
}

interface ClientSession {
  id: string;
  publicId: string;
  ipHash: string;
  ws: WebSocket;
  isAlive: boolean;
  mode: ChatMode | null;
  roomId: string | null;
  lastPartnerId: string | null;
  blockedIds: Set<string>;
  blockedIpHashes: Set<string>;
  preferences: NormalizedPreferences;
  profile: PublicProfileData;
  windowStart: number;
  msgCount: number;
  chatWindowStart: number;
  chatCount: number;
  reportCount: number;
  subscribedLounge: boolean;
}

interface Room {
  id: string;
  mode: ChatMode;
  user1: string;
  user2: string;
  createdAt: number;
}

interface PendingInvite {
  inviteId: string;
  fromClientId: string;
  toClientId: string;
  mode: ChatMode;
  expiresAt: number;
}

function defaultPreferences(): NormalizedPreferences {
  return {
    country: '',
    gender: '',
    interests: [],
    preferredGender: '',
    preferredCountries: [],
    adultRoom: false,
  };
}

function defaultProfile(): PublicProfileData {
  return {
    displayName: 'Guest',
    bio: '',
    avatarColor: '#2563EB',
    discoverable: true,
  };
}

function sanitizeCountryCode(value: unknown): string {
  if (typeof value !== 'string') return '';
  const code = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : '';
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizePreferences(raw: unknown): NormalizedPreferences {
  if (!raw || typeof raw !== 'object') return defaultPreferences();
  const input = raw as Record<string, unknown>;

  const country = sanitizeCountryCode(input.country);
  const rawGender = typeof input.gender === 'string' ? input.gender.trim().toLowerCase() : '';
  const gender = ALLOWED_GENDERS.has(rawGender) ? rawGender : '';

  const rawPrefGender = typeof input.preferredGender === 'string' ? input.preferredGender.trim().toLowerCase() : '';
  const preferredGender = ALLOWED_GENDERS.has(rawPrefGender) ? rawPrefGender : '';

  const interests: string[] = [];
  if (Array.isArray(input.interests)) {
    const seen = new Set<string>();
    for (const item of input.interests) {
      if (typeof item !== 'string') continue;
      const cleaned = item.trim().toLowerCase().slice(0, MAX_INTEREST_LEN);
      if (cleaned && !seen.has(cleaned)) {
        seen.add(cleaned);
        interests.push(cleaned);
        if (interests.length >= MAX_INTERESTS) break;
      }
    }
  }

  const preferredCountries: string[] = [];
  if (Array.isArray(input.preferredCountries)) {
    const seen = new Set<string>();
    for (const item of input.preferredCountries) {
      const code = sanitizeCountryCode(item);
      if (code && !seen.has(code)) {
        seen.add(code);
        preferredCountries.push(code);
        if (preferredCountries.length >= MAX_COUNTRIES) break;
      }
    }
  }

  const adultRoom = Boolean(input.adultRoom);
  return { country, gender, interests, preferredGender, preferredCountries, adultRoom };
}

function sanitizeProfile(raw: unknown, current: PublicProfileData): PublicProfileData {
  if (!raw || typeof raw !== 'object') return current;
  const input = raw as Record<string, unknown>;
  const displayName = sanitizeText(input.displayName, MAX_DISPLAY_NAME_LEN) || current.displayName || 'Guest';
  const bio = typeof input.bio === 'string' ? sanitizeText(input.bio, MAX_BIO_LEN) : current.bio;
  const avatarColor = typeof input.avatarColor === 'string' && ALLOWED_AVATAR_COLORS.has(input.avatarColor)
    ? input.avatarColor
    : current.avatarColor;
  const discoverable = typeof input.discoverable === 'boolean' ? input.discoverable : current.discoverable;
  return { displayName, bio, avatarColor, discoverable };
}

function isValidSdp(obj: unknown, expectedType: 'offer' | 'answer'): obj is RTCSessionDescriptionInit {
  if (!obj || typeof obj !== 'object') return false;
  const sdp = obj as Record<string, unknown>;
  return sdp.type === expectedType && typeof sdp.sdp === 'string' && sdp.sdp.length <= 32 * 1024;
}

function isValidIceCandidate(obj: unknown): obj is RTCIceCandidateInit {
  if (!obj || typeof obj !== 'object') return false;
  const c = obj as Record<string, unknown>;
  if (typeof c.candidate !== 'string' || c.candidate.length > 4096) return false;
  if (c.sdpMid !== undefined && c.sdpMid !== null && typeof c.sdpMid !== 'string') return false;
  if (c.sdpMLineIndex !== undefined && c.sdpMLineIndex !== null && typeof c.sdpMLineIndex !== 'number') return false;
  return true;
}

// ── In-memory authoritative state (zero database) ──────────────────────────
const EPHEMERAL_SALT = crypto.randomBytes(16).toString('hex');
const REPORT_STRIKE_THRESHOLD = 3;
const REPORT_COOLDOWN_MS = 10 * 60_000;
const CONTACT_WINDOW_MS = 10 * 60_000;
const MAX_CONTACT_PER_WINDOW = 5;
const ALLOWED_CONTACT_SUBJECTS = new Set(['bug', 'safety', 'feature', 'partnership', 'privacy', 'other']);

const clients = new Map<string, ClientSession>();
const publicIdToClientId = new Map<string, string>();
const waitingQueues: Record<ChatMode, string[]> = {
  video: [],
  text: [],
};
const rooms = new Map<string, Room>();
const pendingInvites = new Map<string, PendingInvite>();
const reportedByIpHash = new Map<string, Set<string>>();
const cooldownUntilByIpHash = new Map<string, number>();
const contactRateByIpHash = new Map<string, { windowStart: number; count: number }>();

function getClientIpHash(req: http.IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  const rawIp = typeof fwd === 'string'
    ? fwd.split(',')[0].trim()
    : (req.socket?.remoteAddress || '');
  if (!rawIp || rawIp === 'unknown') return 'unknown';
  return crypto.createHash('sha256').update(`${EPHEMERAL_SALT}:${rawIp}`).digest('hex').slice(0, 20);
}

function isBlockedPair(a: ClientSession, b: ClientSession): boolean {
  return (
    a.blockedIds.has(b.id) ||
    b.blockedIds.has(a.id) ||
    (a.ipHash !== 'unknown' && b.blockedIpHashes.has(a.ipHash)) ||
    (b.ipHash !== 'unknown' && a.blockedIpHashes.has(b.ipHash))
  );
}

function getActiveCooldownRemainingMs(ipHash: string): number {
  if (!ipHash || ipHash === 'unknown') return 0;
  const until = cooldownUntilByIpHash.get(ipHash);
  if (!until) return 0;
  const remaining = until - Date.now();
  if (remaining <= 0) {
    cooldownUntilByIpHash.delete(ipHash);
    reportedByIpHash.delete(ipHash);
    return 0;
  }
  return remaining;
}

let presenceBroadcastTimer: ReturnType<typeof setTimeout> | null = null;

function sendJson(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      // Ignore closed socket send errors
    }
  }
}

function buildLoungeSnapshot() {
  const users: Array<{
    publicId: string;
    displayName: string;
    bio: string;
    avatarColor: string;
    country?: string;
    gender?: string;
    interests: string[];
    inRoom: boolean;
  }> = [];

  const interestCounts: Record<string, number> = {};

  for (const client of clients.values()) {
    for (const tag of client.preferences.interests) {
      interestCounts[tag] = (interestCounts[tag] || 0) + 1;
    }

    if (!client.profile.discoverable) continue;

    users.push({
      publicId: client.publicId,
      displayName: client.profile.displayName,
      bio: client.profile.bio,
      avatarColor: client.profile.avatarColor,
      country: client.preferences.country || undefined,
      gender: client.preferences.gender || undefined,
      interests: client.preferences.interests,
      inRoom: client.roomId !== null,
    });
  }

  return { users: users.slice(0, 120), interestCounts };
}

function schedulePresenceBroadcast(): void {
  if (presenceBroadcastTimer) return;
  presenceBroadcastTimer = setTimeout(() => {
    presenceBroadcastTimer = null;
    const count = Math.max(clients.size, 1);
    const countFrame = JSON.stringify({ type: 'presence:count', count });

    let loungeFrame: string | null = null;
    for (const client of clients.values()) {
      if (client.ws.readyState !== WebSocket.OPEN) continue;
      try {
        client.ws.send(countFrame);
        if (client.subscribedLounge) {
          if (loungeFrame === null) {
            const { users, interestCounts } = buildLoungeSnapshot();
            loungeFrame = JSON.stringify({ type: 'lounge:update', users, interestCounts });
          }
          client.ws.send(loungeFrame);
        }
      } catch {
        // ignore
      }
    }
  }, 800);
}

function removeFromQueues(clientId: string): void {
  for (const mode of ['video', 'text'] as const) {
    const queue = waitingQueues[mode];
    const idx = queue.indexOf(clientId);
    if (idx !== -1) {
      queue.splice(idx, 1);
    }
  }
}

function pruneClientInvites(clientId: string): void {
  for (const [id, invite] of pendingInvites.entries()) {
    if (invite.fromClientId === clientId || invite.toClientId === clientId || invite.expiresAt < Date.now()) {
      pendingInvites.delete(id);
    }
  }
}

function getPartnerId(room: Room, clientId: string): string | null {
  if (room.user1 === clientId) return room.user2;
  if (room.user2 === clientId) return room.user1;
  return null;
}

function teardownRoom(clientId: string, notifyPartner: boolean): void {
  const client = clients.get(clientId);
  if (!client || !client.roomId) return;

  const room = rooms.get(client.roomId);
  client.roomId = null;

  if (!room) return;
  rooms.delete(room.id);

  const partnerId = getPartnerId(room, clientId);
  if (!partnerId) return;

  const partner = clients.get(partnerId);
  if (partner) {
    partner.roomId = null;
    partner.lastPartnerId = clientId;
    if (notifyPartner) {
      sendJson(partner.ws, {
        type: 'partner:disconnected',
        roomId: room.id,
      });
    }
  }
  client.lastPartnerId = partnerId;
  schedulePresenceBroadcast();
}

function computeSharedInterests(a: string[], b: string[]): string[] {
  if (a.length === 0 || b.length === 0) return [];
  const setB = new Set(b);
  return a.filter(item => setB.has(item));
}

function buildPartnerProfile(target: ClientSession, sharedInterests: string[]): PartnerProfile {
  return {
    publicId: target.publicId,
    displayName: target.profile.displayName || 'Stranger',
    avatarColor: target.profile.avatarColor,
    country: target.preferences.country || undefined,
    gender: target.preferences.gender || undefined,
    interests: sharedInterests.length > 0 ? sharedInterests : target.preferences.interests.slice(0, 5),
  };
}

function pairUsers(partner: ClientSession, client: ClientSession, mode: ChatMode): void {
  removeFromQueues(partner.id);
  removeFromQueues(client.id);
  teardownRoom(partner.id, true);
  teardownRoom(client.id, true);

  const roomId = crypto.randomUUID();
  const room: Room = {
    id: roomId,
    mode,
    user1: partner.id,
    user2: client.id,
    createdAt: Date.now(),
  };

  rooms.set(roomId, room);
  partner.roomId = roomId;
  client.roomId = roomId;
  partner.mode = mode;
  client.mode = mode;

  const sharedInterests = computeSharedInterests(client.preferences.interests, partner.preferences.interests);

  sendJson(partner.ws, {
    type: 'match:found',
    roomId,
    mode,
    initiator: false,
    partnerProfile: buildPartnerProfile(client, sharedInterests),
  });

  sendJson(client.ws, {
    type: 'match:found',
    roomId,
    mode,
    initiator: true,
    partnerProfile: buildPartnerProfile(partner, sharedInterests),
  });

  schedulePresenceBroadcast();
}

function matchScore(a: ClientSession, b: ClientSession): number {
  let score = 0;

  if (a.lastPartnerId === b.id || b.lastPartnerId === a.id) {
    score -= 100;
  }

  if (a.preferences.preferredCountries.length > 0 && b.preferences.country) {
    if (a.preferences.preferredCountries.includes(b.preferences.country)) score += 30;
    else score -= 15;
  }
  if (b.preferences.preferredCountries.length > 0 && a.preferences.country) {
    if (b.preferences.preferredCountries.includes(a.preferences.country)) score += 30;
    else score -= 15;
  }

  if (a.preferences.preferredGender && b.preferences.gender) {
    if (a.preferences.preferredGender === b.preferences.gender) score += 25;
    else score -= 15;
  }
  if (b.preferences.preferredGender && a.preferences.gender) {
    if (b.preferences.preferredGender === a.preferences.gender) score += 25;
    else score -= 15;
  }

  const shared = computeSharedInterests(a.preferences.interests, b.preferences.interests);
  score += Math.min(shared.length, 5) * 20;

  return score;
}

function tryJoinQueue(client: ClientSession, mode: ChatMode, prefs: NormalizedPreferences): void {
  const cooldownMs = getActiveCooldownRemainingMs(client.ipHash);
  if (cooldownMs > 0) {
    const mins = Math.max(1, Math.ceil(cooldownMs / 60_000));
    sendJson(client.ws, {
      type: 'error',
      message: `Matching is temporarily paused for about ${mins} min due to multiple reports.`,
    });
    return;
  }

  removeFromQueues(client.id);
  teardownRoom(client.id, true);

  client.mode = mode;
  client.preferences = prefs;

  const queue = waitingQueues[mode];

  let bestIdx = -1;
  let bestScore = -Infinity;
  let scanned = 0;
  const MAX_QUEUE_SCAN = 200;

  for (let i = queue.length - 1; i >= 0 && scanned < MAX_QUEUE_SCAN; i--) {
    const candidateId = queue[i];
    const candidate = clients.get(candidateId);
    if (!candidate || candidate.ws.readyState !== WebSocket.OPEN || candidate.id === client.id) {
      queue.splice(i, 1);
      continue;
    }

    if (isBlockedPair(client, candidate)) {
      continue;
    }

    // Strictly isolate Standard (18+) and Adult Room (18+ Opt-In) queues
    if (Boolean(client.preferences.adultRoom) !== Boolean(candidate.preferences.adultRoom)) {
      continue;
    }

    scanned += 1;
    const score = matchScore(client, candidate);
    if (score >= bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  if (bestIdx !== -1) {
    const [partnerId] = queue.splice(bestIdx, 1);
    const partner = clients.get(partnerId);
    if (!partner || partner.ws.readyState !== WebSocket.OPEN) {
      queue.push(client.id);
      sendJson(client.ws, { type: 'queue:waiting', mode });
      schedulePresenceBroadcast();
      return;
    }

    pairUsers(partner, client, mode);
    return;
  }

  queue.push(client.id);
  sendJson(client.ws, { type: 'queue:waiting', mode });
  schedulePresenceBroadcast();
}

function relayToPartner(client: ClientSession, payload: Record<string, unknown>): void {
  if (!client.roomId) return;
  const room = rooms.get(client.roomId);
  if (!room) return;
  const partnerId = getPartnerId(room, client.id);
  if (!partnerId) return;
  const partner = clients.get(partnerId);
  if (!partner) return;
  sendJson(partner.ws, {
    ...payload,
    roomId: room.id,
    senderId: client.id,
  });
}

function checkRateLimit(client: ClientSession): boolean {
  const now = Date.now();
  if (now - client.windowStart > RATE_WINDOW_MS) {
    client.windowStart = now;
    client.msgCount = 0;
  }
  client.msgCount += 1;
  return client.msgCount <= MAX_MSGS_PER_WINDOW;
}

function checkChatRateLimit(client: ClientSession): boolean {
  const now = Date.now();
  if (now - client.chatWindowStart > CHAT_WINDOW_MS) {
    client.chatWindowStart = now;
    client.chatCount = 0;
  }
  client.chatCount += 1;
  return client.chatCount <= MAX_CHAT_PER_WINDOW;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      online: Math.max(clients.size, 1),
      mode: 'in-memory',
    });
  });

  app.post('/api/contact', (req, res) => {
    const ipHash = getClientIpHash(req);
    const now = Date.now();
    const bucket = contactRateByIpHash.get(ipHash);
    if (!bucket || now - bucket.windowStart > CONTACT_WINDOW_MS) {
      contactRateByIpHash.set(ipHash, { windowStart: now, count: 1 });
    } else {
      bucket.count += 1;
      if (bucket.count > MAX_CONTACT_PER_WINDOW) {
        res.status(429).json({ ok: false, error: 'Too many submissions. Please try again in a few minutes.' });
        return;
      }
    }

    const body = (req.body && typeof req.body === 'object') ? req.body as Record<string, unknown> : {};
    const name = sanitizeText(body.name, 80);
    const email = sanitizeText(body.email, 160);
    const rawSubject = typeof body.subject === 'string' ? body.subject.trim().toLowerCase() : '';
    const subject = ALLOWED_CONTACT_SUBJECTS.has(rawSubject) ? rawSubject : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';

    if (!name || name.length < 2) {
      res.status(400).json({ ok: false, error: 'Please enter your name.' });
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
      return;
    }
    if (!subject) {
      res.status(400).json({ ok: false, error: 'Please select a topic.' });
      return;
    }
    if (!message || message.length < 10) {
      res.status(400).json({ ok: false, error: 'Please write at least 10 characters in your message.' });
      return;
    }

    const referenceId = `OMG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    console.info(`[contact] ref=${referenceId} subject=${subject} nameLen=${name.length} msgLen=${message.length}`);
    res.status(200).json({
      ok: true,
      referenceId,
      receivedAt: new Date(now).toISOString(),
    });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    let cachedIndexHtml = '';
    try {
      cachedIndexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    } catch {
      cachedIndexHtml = '';
    }

    app.use(express.static(distDir, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    }));

    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path === '/ws') {
        next();
        return;
      }
      if (!cachedIndexHtml) {
        try {
          cachedIndexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
        } catch {
          res.sendFile(indexHtmlPath);
          return;
        }
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(injectSeoMeta(cachedIndexHtml, req.path));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    server,
    path: '/ws',
    maxPayload: MAX_PAYLOAD_BYTES,
  });

  wss.on('connection', (ws, req) => {
    const id = crypto.randomUUID();
    const publicId = crypto.randomUUID();
    const ipHash = getClientIpHash(req);
    const now = Date.now();
    const client: ClientSession = {
      id,
      publicId,
      ipHash,
      ws,
      isAlive: true,
      mode: null,
      roomId: null,
      lastPartnerId: null,
      blockedIds: new Set(),
      blockedIpHashes: new Set(),
      preferences: defaultPreferences(),
      profile: defaultProfile(),
      windowStart: now,
      msgCount: 0,
      chatWindowStart: now,
      chatCount: 0,
      reportCount: 0,
      subscribedLounge: false,
    };

    clients.set(id, client);
    publicIdToClientId.set(publicId, id);

    const { users, interestCounts } = buildLoungeSnapshot();

    sendJson(ws, {
      type: 'session:init',
      userId: id,
      publicId,
      onlineCount: Math.max(clients.size, 1),
      interestCounts,
      loungeUsers: users,
    });

    schedulePresenceBroadcast();

    ws.on('pong', () => {
      client.isAlive = true;
    });

    ws.on('message', (raw) => {
      if (!checkRateLimit(client)) {
        sendJson(ws, { type: 'error', message: 'Too many requests. Slow down briefly.' });
        return;
      }

      let msg: Record<string, unknown>;
      try {
        const text = typeof raw === 'string' ? raw : raw.toString('utf8');
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object') return;
        msg = parsed as Record<string, unknown>;
      } catch {
        return;
      }

      const type = typeof msg.type === 'string' ? msg.type : '';

      switch (type) {
        case 'ping': {
          sendJson(ws, { type: 'pong', onlineCount: Math.max(clients.size, 1) });
          break;
        }

        case 'profile:update': {
          if (msg.profile) {
            client.profile = sanitizeProfile(msg.profile, client.profile);
          }
          if (msg.preferences) {
            client.preferences = sanitizePreferences(msg.preferences);
          }
          schedulePresenceBroadcast();
          break;
        }

        case 'lounge:list': {
          client.subscribedLounge = true;
          const snapshot = buildLoungeSnapshot();
          sendJson(ws, {
            type: 'lounge:update',
            users: snapshot.users,
            interestCounts: snapshot.interestCounts,
          });
          break;
        }

        case 'lounge:unsubscribe': {
          client.subscribedLounge = false;
          break;
        }

        case 'invite:send': {
          const remainingMs = getActiveCooldownRemainingMs(client.ipHash);
          if (remainingMs > 0) {
            const mins = Math.max(1, Math.ceil(remainingMs / 60_000));
            sendJson(ws, {
              type: 'error',
              message: `Invites are temporarily paused for ${mins} minute${mins === 1 ? '' : 's'} due to community reports.`,
            });
            return;
          }
          const targetPublicId = typeof msg.toPublicId === 'string' ? msg.toPublicId : '';
          const mode = typeof msg.mode === 'string' && ALLOWED_MODES.has(msg.mode)
            ? (msg.mode as ChatMode)
            : 'video';
          const targetClientId = publicIdToClientId.get(targetPublicId);
          if (!targetClientId || targetClientId === client.id) return;
          const target = clients.get(targetClientId);
          if (
            !target ||
            !target.profile.discoverable ||
            target.roomId !== null ||
            isBlockedPair(client, target) ||
            getActiveCooldownRemainingMs(target.ipHash) > 0
          ) {
            sendJson(ws, { type: 'invite:unavailable', toPublicId: targetPublicId });
            return;
          }

          pruneClientInvites(client.id);
          const inviteId = crypto.randomUUID();
          const expiresAt = Date.now() + INVITE_TTL_MS;
          pendingInvites.set(inviteId, {
            inviteId,
            fromClientId: client.id,
            toClientId: target.id,
            mode,
            expiresAt,
          });

          sendJson(target.ws, {
            type: 'invite:incoming',
            invite: {
              inviteId,
              fromPublicId: client.publicId,
              fromName: client.profile.displayName || 'Stranger',
              fromAvatarColor: client.profile.avatarColor,
              fromCountry: client.preferences.country || undefined,
              mode,
              expiresAt,
            },
          });
          sendJson(ws, { type: 'invite:sent', inviteId, toPublicId: targetPublicId });
          break;
        }

        case 'invite:accept': {
          const inviteId = typeof msg.inviteId === 'string' ? msg.inviteId : '';
          const invite = pendingInvites.get(inviteId);
          if (!invite || invite.toClientId !== client.id || invite.expiresAt < Date.now()) {
            pendingInvites.delete(inviteId);
            return;
          }
          pendingInvites.delete(inviteId);
          const sender = clients.get(invite.fromClientId);
          if (!sender || sender.ws.readyState !== WebSocket.OPEN) return;
          pairUsers(sender, client, invite.mode);
          break;
        }

        case 'invite:decline': {
          const inviteId = typeof msg.inviteId === 'string' ? msg.inviteId : '';
          const invite = pendingInvites.get(inviteId);
          if (!invite || invite.toClientId !== client.id) return;
          pendingInvites.delete(inviteId);
          const sender = clients.get(invite.fromClientId);
          if (sender) {
            sendJson(sender.ws, { type: 'invite:declined', inviteId });
          }
          break;
        }

        case 'queue:join': {
          const mode = typeof msg.mode === 'string' && ALLOWED_MODES.has(msg.mode)
            ? (msg.mode as ChatMode)
            : null;
          if (!mode) return;
          const prefs = sanitizePreferences(msg.preferences);
          tryJoinQueue(client, mode, prefs);
          break;
        }

        case 'queue:leave': {
          removeFromQueues(client.id);
          client.mode = null;
          break;
        }

        case 'room:leave': {
          removeFromQueues(client.id);
          teardownRoom(client.id, true);
          break;
        }

        case 'room:reaction': {
          const reaction = typeof msg.reaction === 'string' && ALLOWED_REACTIONS.has(msg.reaction)
            ? msg.reaction
            : null;
          if (!reaction) return;
          relayToPartner(client, { type: 'room:reaction', reaction });
          break;
        }

        case 'room:game': {
          const rawEvent = msg.event;
          if (!rawEvent || typeof rawEvent !== 'object') return;
          const ev = rawEvent as Record<string, unknown>;
          const game = typeof ev.game === 'string' && ALLOWED_GAMES.has(ev.game) ? ev.game : null;
          const action = typeof ev.action === 'string' && ALLOWED_GAME_ACTIONS.has(ev.action) ? ev.action : null;
          if (!game || !action) return;
          const value =
            typeof ev.value === 'string'
              ? ev.value.slice(0, 24)
              : typeof ev.value === 'number' && Number.isFinite(ev.value)
              ? ev.value
              : undefined;
          const round = typeof ev.round === 'number' && Number.isFinite(ev.round) ? Math.floor(ev.round) : undefined;
          relayToPartner(client, {
            type: 'room:game',
            event: {
              game,
              action,
              ...(value !== undefined ? { value } : {}),
              ...(round !== undefined ? { round } : {}),
            },
          });
          break;
        }

        case 'friend:request': {
          relayToPartner(client, {
            type: 'friend:request',
            profile: buildPartnerProfile(client, []),
          });
          break;
        }

        case 'friend:accept': {
          relayToPartner(client, {
            type: 'friend:accept',
            profile: buildPartnerProfile(client, []),
          });
          break;
        }

        case 'signal:offer': {
          if (!isValidSdp(msg.offer, 'offer')) return;
          relayToPartner(client, {
            type: 'signal:offer',
            signalId: crypto.randomUUID(),
            offer: msg.offer,
          });
          break;
        }

        case 'signal:answer': {
          if (!isValidSdp(msg.answer, 'answer')) return;
          relayToPartner(client, {
            type: 'signal:answer',
            signalId: crypto.randomUUID(),
            answer: msg.answer,
          });
          break;
        }

        case 'signal:ice': {
          if (!isValidIceCandidate(msg.candidate)) return;
          relayToPartner(client, {
            type: 'signal:ice',
            signalId: crypto.randomUUID(),
            candidate: msg.candidate,
          });
          break;
        }

        case 'chat:message': {
          if (!checkChatRateLimit(client)) return;
          if (typeof msg.text !== 'string') return;
          const text = msg.text.trim();
          if (!text || text.length > MAX_CHAT_LENGTH) return;
          relayToPartner(client, {
            type: 'chat:message',
            msgId: crypto.randomUUID(),
            text,
          });
          break;
        }

        case 'chat:typing': {
          relayToPartner(client, { type: 'chat:typing' });
          break;
        }

        case 'chat:stop-typing': {
          relayToPartner(client, { type: 'chat:stop-typing' });
          break;
        }

        case 'report:submit': {
          const reason = typeof msg.reason === 'string' && ALLOWED_REPORT_REASONS.has(msg.reason)
            ? msg.reason
            : 'other';
          client.reportCount += 1;
          if (client.roomId && client.reportCount <= 20) {
            const room = rooms.get(client.roomId);
            const partnerId = room ? getPartnerId(room, client.id) : null;
            const partner = partnerId ? clients.get(partnerId) : null;
            if (partner) {
              client.blockedIds.add(partner.id);
              partner.blockedIds.add(client.id);
              if (partner.ipHash && partner.ipHash !== 'unknown') client.blockedIpHashes.add(partner.ipHash);
              if (client.ipHash && client.ipHash !== 'unknown') partner.blockedIpHashes.add(client.ipHash);

              const targetKey = (partner.ipHash && partner.ipHash !== 'unknown') ? partner.ipHash : partner.id;
              let reporters = reportedByIpHash.get(targetKey);
              if (!reporters) {
                reporters = new Set();
                reportedByIpHash.set(targetKey, reporters);
              }
              reporters.add((client.ipHash && client.ipHash !== 'unknown') ? client.ipHash : client.id);

              if (reporters.size >= REPORT_STRIKE_THRESHOLD) {
                if (partner.ipHash && partner.ipHash !== 'unknown') {
                  cooldownUntilByIpHash.set(targetKey, Date.now() + REPORT_COOLDOWN_MS);
                }
                removeFromQueues(partner.id);
                sendJson(partner.ws, {
                  type: 'error',
                  message: 'Matching is temporarily paused for 10 minutes due to multiple community reports.',
                });
                console.info(`[moderation] cooldown applied strikes=${reporters.size} reason=${reason}`);
              } else {
                console.info(`[moderation] report recorded reason=${reason} strikes=${reporters.size}`);
              }
            }
          }
          removeFromQueues(client.id);
          teardownRoom(client.id, true);
          break;
        }

        default:
          break;
      }
    });

    const cleanup = () => {
      pruneClientInvites(client.id);
      removeFromQueues(client.id);
      teardownRoom(client.id, true);
      publicIdToClientId.delete(client.publicId);
      clients.delete(client.id);
      schedulePresenceBroadcast();
    };

    ws.on('close', cleanup);
    ws.on('error', cleanup);
  });

  const heartbeat = setInterval(() => {
    const now = Date.now();
    for (const [id, invite] of pendingInvites.entries()) {
      if (invite.expiresAt < now) pendingInvites.delete(id);
    }
    for (const [ipHash, until] of cooldownUntilByIpHash.entries()) {
      if (until <= now) {
        cooldownUntilByIpHash.delete(ipHash);
        reportedByIpHash.delete(ipHash);
      }
    }
    for (const [ipHash, bucket] of contactRateByIpHash.entries()) {
      if (now - bucket.windowStart > CONTACT_WINDOW_MS) {
        contactRateByIpHash.delete(ipHash);
      }
    }

    for (const client of clients.values()) {
      if (!client.isAlive) {
        try {
          client.ws.terminate();
        } catch {
          // ignore
        }
        pruneClientInvites(client.id);
        removeFromQueues(client.id);
        teardownRoom(client.id, true);
        publicIdToClientId.delete(client.publicId);
        clients.delete(client.id);
        schedulePresenceBroadcast();
        continue;
      }
      client.isAlive = false;
      try {
        client.ws.ping();
      } catch {
        // ignore
      }
    }
  }, HEARTBEAT_INTERVAL_MS);

  wss.on('close', () => {
    clearInterval(heartbeat);
  });

  server.listen(PORT, HOST, () => {
    console.log(`Omeagle server running on http://${HOST}:${PORT} (${IS_PROD ? 'production' : 'development'}, zero-db WebSocket mode)`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
