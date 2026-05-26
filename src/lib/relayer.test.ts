import { describe, it, expect, afterEach, vi } from 'vitest';
import { getRemainingVotes } from './relayer';

afterEach(() => vi.restoreAllMocks());

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('getRemainingVotes', () => {
  it('parses vote_count from a successful response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        data: { id: '49', type: 'vote_count', attributes: { vote_count: 498 } },
        included: [],
      }),
    );
    await expect(getRemainingVotes('49')).resolves.toBe(498);
  });

  it('throws on a non-OK status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('nope', { status: 500 }),
    );
    await expect(getRemainingVotes('49')).rejects.toThrow();
  });

  it('throws on a malformed body', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ data: { attributes: {} } }),
    );
    await expect(getRemainingVotes('49')).rejects.toThrow(
      'malformed remaining-votes response',
    );
  });
});
