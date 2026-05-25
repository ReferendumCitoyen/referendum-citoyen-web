import type { ProposalInfo } from '../types/proposal';
import { CACHE_TTL_MS } from '../config';

const BIGINT_TAG = '__bigint';

interface CacheEntry {
  ts: number;
  payload: unknown;
}

export function cacheKey(ids: readonly string[]): string {
  const sorted = [...ids].sort((a, b) => Number(a) - Number(b)).join(',');
  return `proposals:v1:${sorted}`;
}

function replacer(_k: string, v: unknown): unknown {
  if (typeof v === 'bigint') return { [BIGINT_TAG]: v.toString() };
  return v;
}

function reviver(_k: string, v: unknown): unknown {
  if (
    v !== null &&
    typeof v === 'object' &&
    BIGINT_TAG in (v as Record<string, unknown>)
  ) {
    return BigInt((v as Record<string, string>)[BIGINT_TAG]);
  }
  return v;
}

export function writeCache(
  ids: readonly string[],
  proposals: readonly ProposalInfo[],
): void {
  try {
    const entry: CacheEntry = { ts: Date.now(), payload: proposals };
    localStorage.setItem(cacheKey(ids), JSON.stringify(entry, replacer));
  } catch {
    // localStorage may be unavailable (private mode, quota, etc.) — safe no-op.
  }
}

export function readCache(ids: readonly string[]): ProposalInfo[] | null {
  try {
    const raw = localStorage.getItem(cacheKey(ids));
    if (!raw) return null;
    const entry = JSON.parse(raw, reviver) as CacheEntry;
    if (Date.now() - entry.ts > CACHE_TTL_MS) return null;
    return entry.payload as ProposalInfo[];
  } catch {
    return null;
  }
}
