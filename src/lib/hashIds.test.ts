import { describe, it, expect, vi } from 'vitest';
import { parseHashIds } from './hashIds';

const DEFAULT = ['49', '48', '47', '25'];

describe('parseHashIds', () => {
  it('returns defaults when hash is empty', () => {
    expect(parseHashIds('', DEFAULT)).toEqual(DEFAULT);
  });
  it('returns defaults when hash lacks ids=', () => {
    expect(parseHashIds('#foo=bar', DEFAULT)).toEqual(DEFAULT);
  });
  it('parses a comma-separated list', () => {
    expect(parseHashIds('#ids=50,49', DEFAULT)).toEqual(['50', '49']);
  });
  it('tolerates surrounding whitespace inside the list', () => {
    expect(parseHashIds('#ids=50, 49 ,48', DEFAULT)).toEqual(['50', '49', '48']);
  });
  it('falls back when any token is non-numeric', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(parseHashIds('#ids=50,abc,48', DEFAULT)).toEqual(DEFAULT);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
  it('falls back on empty value', () => {
    expect(parseHashIds('#ids=', DEFAULT)).toEqual(DEFAULT);
  });
  it('deduplicates while preserving first-occurrence order', () => {
    expect(parseHashIds('#ids=49,48,49', DEFAULT)).toEqual(['49', '48']);
  });
});
