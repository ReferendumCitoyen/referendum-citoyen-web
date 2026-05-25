import { useCallback, useEffect, useState } from 'react';
import i18n, { type Locale, SUPPORTED_LOCALES } from '../i18n';

const STORAGE_KEY = 'lang';

export function useLocale(): { locale: Locale; toggle: () => void; setLocale: (l: Locale) => void } {
  const [locale, setLocaleState] = useState<Locale>(
    () => (i18n.language as Locale),
  );

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
    i18n.changeLanguage(locale);
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore
    }
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    if (SUPPORTED_LOCALES.includes(l)) setLocaleState(l);
  }, []);

  const toggle = useCallback(() => {
    setLocaleState((l) => (l === 'fr' ? 'en' : 'fr'));
  }, []);

  return { locale, toggle, setLocale };
}
