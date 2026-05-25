import { describe, it, expect } from 'vitest';
import { classifyStatus } from './status';

describe('classifyStatus', () => {
  it('returns "upcoming" when now is before start', () => {
    expect(classifyStatus(100n, 50n, 99)).toBe('upcoming');
  });
  it('returns "current" exactly at start', () => {
    expect(classifyStatus(100n, 50n, 100)).toBe('current');
  });
  it('returns "current" mid-window', () => {
    expect(classifyStatus(100n, 50n, 120)).toBe('current');
  });
  it('returns "past" exactly at start + duration', () => {
    expect(classifyStatus(100n, 50n, 150)).toBe('past');
  });
  it('returns "past" after end', () => {
    expect(classifyStatus(100n, 50n, 9999)).toBe('past');
  });
  it('treats zero start + zero duration as past', () => {
    expect(classifyStatus(0n, 0n, 1)).toBe('past');
  });
});
