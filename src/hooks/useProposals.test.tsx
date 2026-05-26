import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useProposals } from './useProposals';
import * as rarimo from '../lib/rarimo';
import * as relayer from '../lib/relayer';
import type { ProposalInfo } from '../types/proposal';

function mkProposal(id: string, overrides: Partial<ProposalInfo> = {}): ProposalInfo {
  return {
    id,
    startTimestamp: 1700000000n,
    duration: 86400n,
    imageCID: '',
    title: `Proposal ${id}`,
    description: '',
    questions: [],
    rankingBased: false,
    votingResults: [],
    ...overrides,
  };
}

describe('useProposals', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.spyOn(relayer, 'getRemainingVotes').mockResolvedValue(0);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('starts every id in loading state and resolves them to ready', async () => {
    const spy = vi
      .spyOn(rarimo, 'getProposalInfo')
      .mockImplementation(async (id) => mkProposal(id));

    const { result } = renderHook(() => useProposals(['49', '48']));

    expect(result.current.byId.get('49')?.status).toBe('loading');
    expect(result.current.byId.get('48')?.status).toBe('loading');

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.byId.get('49')?.status).toBe('ready');
    expect(result.current.byId.get('48')?.status).toBe('ready');
    // Accounts for React strict mode double-mount
    expect(spy.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it('sets initial fetch failure to error state', async () => {
    vi.spyOn(rarimo, 'getProposalInfo').mockRejectedValue(new Error('boom'));
    const { result } = renderHook(() => useProposals(['49']));
    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });
    expect(result.current.byId.get('49')?.status).toBe('error');
  });

  it('leaves the card ready with remainingVotes undefined when the relayer fails', async () => {
    vi.spyOn(rarimo, 'getProposalInfo').mockImplementation(async (id) => mkProposal(id));
    vi.spyOn(relayer, 'getRemainingVotes').mockRejectedValue(new Error('relayer down'));

    const { result } = renderHook(() => useProposals(['49']));
    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    const state = result.current.byId.get('49');
    expect(state?.status).toBe('ready');
    if (state?.status === 'ready') {
      expect(state.data.remainingVotes).toBeUndefined();
    }
  });

  it('preserves ready data when a background refresh fails', async () => {
    let call = 0;
    vi.spyOn(rarimo, 'getProposalInfo').mockImplementation(async (id) => {
      call++;
      if (call === 1) return mkProposal(id, { title: 'v1' });
      throw new Error('background-fail');
    });

    const { result } = renderHook(() => useProposals(['49']));
    await act(async () => { await vi.runOnlyPendingTimersAsync(); });
    expect(result.current.byId.get('49')?.status).toBe('ready');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });

    const state = result.current.byId.get('49');
    expect(state?.status).toBe('ready');
    if (state?.status === 'ready') {
      expect(state.data.title).toBe('v1');
      expect(state.refreshing).toBe(false);
    }
  });

  it('skips polling while the page is hidden', async () => {
    const spy = vi
      .spyOn(rarimo, 'getProposalInfo')
      .mockResolvedValue(mkProposal('49'));

    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => true,
    });

    renderHook(() => useProposals(['49']));
    await act(async () => { await vi.runOnlyPendingTimersAsync(); });
    spy.mockClear();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });

    expect(spy).not.toHaveBeenCalled();

    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => false,
    });
  });

  it('manual refresh triggers immediate fetch', async () => {
    const spy = vi
      .spyOn(rarimo, 'getProposalInfo')
      .mockResolvedValue(mkProposal('49'));
    const { result } = renderHook(() => useProposals(['49']));
    await act(async () => { await vi.runOnlyPendingTimersAsync(); });
    spy.mockClear();

    await act(async () => {
      result.current.refresh();
      await vi.runOnlyPendingTimersAsync();
    });

    expect(spy).toHaveBeenCalled();
  });
});
