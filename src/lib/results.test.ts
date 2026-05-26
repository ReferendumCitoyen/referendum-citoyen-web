import { describe, it, expect } from 'vitest';
import { tallyQuestion, totalVoters } from './results';

describe('tallyQuestion', () => {
  it('returns counts and percentages for a non-zero question', () => {
    const tally = tallyQuestion(
      [10n, 30n, 60n],
      ['Yes', 'No', 'Maybe'],
    );
    expect(tally.total).toBe(100n);
    expect(tally.options).toEqual([
      { label: 'Yes', count: 10n, percent: 10, rank: 3 },
      { label: 'No', count: 30n, percent: 30, rank: 2 },
      { label: 'Maybe', count: 60n, percent: 60, rank: 1 },
    ]);
    expect(tally.winnerIndex).toBe(2);
  });

  it('rounds percentages to one decimal', () => {
    const tally = tallyQuestion([1n, 2n], ['A', 'B']);
    expect(tally.options[0].percent).toBe(33.3);
    expect(tally.options[1].percent).toBe(66.7);
  });

  it('returns zero total and null winner for all-zero counts', () => {
    const tally = tallyQuestion([0n, 0n], ['A', 'B']);
    expect(tally.total).toBe(0n);
    expect(tally.options.every((o) => o.percent === 0)).toBe(true);
    expect(tally.winnerIndex).toBeNull();
  });

  it('pads counts shorter than labels with zeros', () => {
    const tally = tallyQuestion([5n], ['A', 'B', 'C']);
    expect(tally.options).toHaveLength(3);
    expect(tally.options[1].count).toBe(0n);
    expect(tally.options[2].count).toBe(0n);
  });

  it('breaks rank ties by original index (stable)', () => {
    const tally = tallyQuestion([5n, 5n], ['A', 'B']);
    expect(tally.options[0].rank).toBe(1);
    expect(tally.options[1].rank).toBe(2);
  });
});

describe('totalVoters', () => {
  it('sums variant counts for a single-question poll', () => {
    expect(totalVoters([[10n, 30n, 60n]])).toBe(100);
  });

  it('returns the max question total when questions differ', () => {
    expect(totalVoters([[5n, 5n], [3n, 2n, 1n]])).toBe(10);
  });

  it('returns 0 for no questions', () => {
    expect(totalVoters([])).toBe(0);
  });

  it('returns 0 when all counts are zero', () => {
    expect(totalVoters([[0n, 0n]])).toBe(0);
  });
});
