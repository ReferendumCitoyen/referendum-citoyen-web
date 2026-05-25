import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocale } from './useLocale';
import '../i18n';

describe('useLocale', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('toggles between fr and en and persists', () => {
    const { result } = renderHook(() => useLocale());
    expect(['fr', 'en']).toContain(result.current.locale);
    act(() => result.current.toggle());
    expect(localStorage.getItem('lang')).toBe(result.current.locale);
  });

  it('reflects in the <html lang> attribute', () => {
    const { result } = renderHook(() => useLocale());
    act(() => result.current.toggle());
    expect(document.documentElement.getAttribute('lang')).toBe(result.current.locale);
  });
});
