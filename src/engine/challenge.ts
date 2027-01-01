import { PEG_COLORS } from './colors';
import type { GameConfig, PegColorId } from './types';

export interface ChallengePayload {
  positions: number;
  colorCount: number;
  maxAttempts: number;
  secret: PegColorId[];
}

// Simple reversible obfuscation mask so the URL token doesn't casually spoil colors
const XOR_MASK = [0x5a, 0x3c, 0x71, 0x2d, 0x67, 0x4b, 0x19, 0x8e];

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(token: string): Uint8Array | null {
  try {
    const normalized = token.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    const binary = atob(normalized + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function encodeChallenge(payload: ChallengePayload): string {
  const { positions, colorCount, maxAttempts, secret } = payload;
  if (secret.length !== positions || positions < 4 || positions > 5) {
    throw new Error('Invalid challenge code length.');
  }

  const raw = new Uint8Array(3 + positions);
  raw[0] = positions;
  raw[1] = colorCount;
  raw[2] = maxAttempts;

  for (let i = 0; i < positions; i++) {
    const colorIdx = PEG_COLORS.findIndex((c) => c.id === secret[i]);
    if (colorIdx < 0 || colorIdx >= colorCount) {
      throw new Error('Invalid color in challenge code.');
    }
    raw[3 + i] = colorIdx;
  }

  const masked = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    masked[i] = raw[i] ^ XOR_MASK[i % XOR_MASK.length];
  }

  return toBase64Url(masked);
}

export function decodeChallenge(token: string): ChallengePayload | null {
  if (!token || token.length > 32) return null;
  const masked = fromBase64Url(token);
  if (!masked || masked.length < 7 || masked.length > 8) return null;

  const raw = new Uint8Array(masked.length);
  for (let i = 0; i < masked.length; i++) {
    raw[i] = masked[i] ^ XOR_MASK[i % XOR_MASK.length];
  }

  const positions = raw[0];
  const colorCount = raw[1];
  const maxAttempts = raw[2];

  if (positions < 4 || positions > 5) return null;
  if (colorCount < 4 || colorCount > PEG_COLORS.length) return null;
  if (maxAttempts < 6 || maxAttempts > 15) return null;
  if (raw.length !== 3 + positions) return null;

  const secret: PegColorId[] = [];
  for (let i = 0; i < positions; i++) {
    const colorIdx = raw[3 + i];
    if (colorIdx >= colorCount || !PEG_COLORS[colorIdx]) return null;
    secret.push(PEG_COLORS[colorIdx].id);
  }

  return { positions, colorCount, maxAttempts, secret };
}

export function challengeToConfig(payload: ChallengePayload): GameConfig {
  return {
    positions: payload.positions,
    colorCount: payload.colorCount,
    maxAttempts: payload.maxAttempts,
    allowDuplicates: true,
    levelId: 'challenge',
  };
}

export function buildChallengeUrl(token: string): string {
  if (typeof window === 'undefined') {
    return `https://daniellopezluis.github.io/clevermind/?c=${token}`;
  }
  const url = new URL(window.location.href);
  url.search = `?c=${token}`;
  url.hash = '';
  return url.toString();
}
