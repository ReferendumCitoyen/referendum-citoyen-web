import { RELAYER_BASE } from '../config';

/** Well-formed relayer response shape; runtime guards still validate untrusted input. */
interface RemainingVotesResponse {
  data?: { attributes?: { vote_count?: number } };
}

/**
 * Remaining provisioned votes for a proposal, per the relayer.
 * Note: the relayer field is named `vote_count` but represents the
 * *remaining* count (gas-funded capacity minus votes already cast).
 */
export async function getRemainingVotes(id: string): Promise<number> {
  const resp = await fetch(
    `${RELAYER_BASE}/v2/count-remaining-votes/${id}`,
    { method: 'GET', headers: { Accept: 'application/json' } },
  );
  if (!resp.ok) {
    throw new Error(`Relayer ${resp.status} for proposal ${id}`);
  }
  const body = (await resp.json()) as RemainingVotesResponse;
  const count = body.data?.attributes?.vote_count;
  if (typeof count !== 'number') {
    throw new Error(`Relayer: malformed remaining-votes response for ${id}`);
  }
  return count;
}
