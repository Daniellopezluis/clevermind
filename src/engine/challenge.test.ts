import { describe, expect, it } from 'vitest';
import { decodeChallenge, encodeChallenge } from './challenge';

describe('challenge link encoder/decoder', () => {
  it('round-trips a 5-peg challenge code accurately', () => {
    const payload = {
      positions: 5,
      colorCount: 6,
      maxAttempts: 12,
      secret: ['terracotta', 'plum', 'ivory', 'cobalt', 'terracotta'] as const,
    };
    const token = encodeChallenge({
      ...payload,
      secret: [...payload.secret],
    });
    expect(token.length).toBeLessThanOrEqual(16);

    const decoded = decodeChallenge(token);
    expect(decoded).toEqual(payload);
  });

  it('returns null for tampered or invalid tokens', () => {
    expect(decodeChallenge('')).toBeNull();
    expect(decodeChallenge('not-valid-base64!!!')).toBeNull();
    expect(decodeChallenge('AAAA')).toBeNull();
  });
});
