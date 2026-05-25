import type { ProposalStatus } from '../types/proposal';

export function classifyStatus(
  startTimestamp: bigint,
  duration: bigint,
  nowSeconds: number,
): ProposalStatus {
  const now = BigInt(Math.floor(nowSeconds));
  if (now < startTimestamp) return 'upcoming';
  if (now >= startTimestamp + duration) return 'past';
  return 'current';
}

export function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}
