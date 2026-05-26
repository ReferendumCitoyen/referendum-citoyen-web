import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { POLL_INTERVAL_MS } from '../config';
import { readCache, writeCache } from '../lib/cache';
import { getProposalInfo } from '../lib/rarimo';
import { getRemainingVotes } from '../lib/relayer';
import type { ProposalInfo, ProposalState } from '../types/proposal';

export interface UseProposalsResult {
  byId: Map<string, ProposalState>;
  refresh: () => void;
  anyLoading: boolean;
}

export function useProposals(ids: readonly string[]): UseProposalsResult {
  const stableIds = useMemo(() => [...ids], [ids.join(',')]);

  const [byId, setById] = useState<Map<string, ProposalState>>(() => {
    const initial = new Map<string, ProposalState>();
    const cached = readCache(stableIds);
    const cachedMap = new Map<string, ProposalInfo>(
      cached?.map((p) => [p.id, p]) ?? [],
    );
    for (const id of stableIds) {
      const c = cachedMap.get(id);
      if (c) {
        initial.set(id, {
          status: 'ready',
          data: c,
          refreshing: true,
          lastFetchedAt: 0,
        });
      } else {
        initial.set(id, { status: 'loading' });
      }
    }
    return initial;
  });

  const inFlightRef = useRef(false);
  const stableIdsRef = useRef(stableIds);
  stableIdsRef.current = stableIds;

  const fetchAll = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    setById((prev) => {
      const next = new Map(prev);
      for (const [id, state] of next) {
        if (state.status === 'ready') {
          next.set(id, { ...state, refreshing: true });
        }
      }
      return next;
    });

    const settled = await Promise.allSettled(
      stableIdsRef.current.map((id) =>
        Promise.all([
          getProposalInfo(id),
          // Relayer is best-effort: a failure must not fail the card.
          getRemainingVotes(id).catch(() => undefined),
        ]).then(([data, remainingVotes]) => ({
          id,
          data: { ...data, remainingVotes },
        })),
      ),
    );

    setById((prev) => {
      const next = new Map(prev);
      const succeeded: ProposalInfo[] = [];
      settled.forEach((r, i) => {
        const id = stableIdsRef.current[i];
        const prevState = next.get(id);
        if (r.status === 'fulfilled') {
          succeeded.push(r.value.data);
          next.set(id, {
            status: 'ready',
            data: r.value.data,
            refreshing: false,
            lastFetchedAt: Date.now(),
          });
        } else {
          if (prevState && prevState.status === 'ready') {
            // Background failure: preserve data, clear refreshing.
            next.set(id, { ...prevState, refreshing: false });
            console.warn(`[useProposals] Background refresh failed for ${id}:`, r.reason);
          } else {
            next.set(id, {
              status: 'error',
              error: (r.reason as Error)?.message ?? 'unknown',
              retrying: false,
            });
          }
        }
      });
      if (succeeded.length > 0) writeCache(stableIdsRef.current, succeeded);
      return next;
    });

    inFlightRef.current = false;
  }, []);

  // Holds the active polling interval so manual refresh can reset it.
  const intervalRef = useRef<number | null>(null);

  const startInterval = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
    }
    intervalRef.current = window.setInterval(() => {
      if (document.hidden) return;
      void fetchAll();
    }, POLL_INTERVAL_MS);
  }, [fetchAll]);

  // Initial fetch + visibility-aware polling
  useEffect(() => {
    void fetchAll();
    startInterval();
    const onVisible = () => {
      if (!document.hidden) void fetchAll();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [fetchAll, startInterval]);

  const refresh = useCallback(() => {
    void fetchAll();
    startInterval();
  }, [fetchAll, startInterval]);

  const anyLoading = useMemo(() => {
    for (const state of byId.values()) {
      if (state.status === 'loading') return true;
      if (state.status === 'ready' && state.refreshing) return true;
    }
    return false;
  }, [byId]);

  return { byId, refresh, anyLoading };
}
