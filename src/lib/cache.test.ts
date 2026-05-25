import { describe, it, expect, beforeEach, vi } from 'vitest';
import { cacheKey, readCache, writeCache } from './cache';
import type { ProposalInfo } from '../types/proposal';

const sample: ProposalInfo = {
  id: '49',
  startTimestamp: 1700000000n,
  duration: 86400n,
  imageCID: 'Qm123',
  title: 'Sample',
  description: '',
  questions: [{ title: 'Q', variants: ['Y', 'N'] }],
  rankingBased: false,
  votingResults: [[10n, 5n]],
};

describe('cacheKey', () => {
  it('is order-independent (sorts ids numerically)', () => {
    expect(cacheKey(['49', '25', '48'])).toBe(cacheKey(['25', '48', '49']));
  });
  it('matches a stable format', () => {
    expect(cacheKey(['49', '48'])).toBe('proposals:v1:48,49');
  });
});

describe('cache read/write', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips bigints', () => {
    writeCache(['49'], [sample]);
    const back = readCache(['49']);
    expect(back).not.toBeNull();
    expect(back![0].startTimestamp).toBe(1700000000n);
    expect(back![0].votingResults[0][0]).toBe(10n);
  });

  it('returns null when no entry exists', () => {
    expect(readCache(['49'])).toBeNull();
  });

  it('returns null when entry is older than TTL', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    writeCache(['49'], [sample]);
    vi.setSystemTime(new Date('2026-01-01T00:11:00Z')); // 11 min later
    expect(readCache(['49'])).toBeNull();
    vi.useRealTimers();
  });

  it('survives malformed entries by returning null', () => {
    localStorage.setItem(cacheKey(['49']), '{not json');
    expect(readCache(['49'])).toBeNull();
  });
});
