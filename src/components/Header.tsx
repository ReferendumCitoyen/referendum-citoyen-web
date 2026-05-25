import { useTranslation } from 'react-i18next';
import { useTheme } from '../hooks/useTheme';
import { useLocale } from '../hooks/useLocale';
import { IconButton } from './IconButton';
import { MoonIcon, RefreshIcon, SunIcon } from '../icons';

interface Props {
  onRefresh: () => void;
  refreshing: boolean;
}

export function Header({ onRefresh, refreshing }: Props) {
  const { t } = useTranslation();
  const { theme, toggle: toggleTheme } = useTheme();
  const { locale, toggle: toggleLocale } = useLocale();
  const otherLang = locale === 'fr' ? 'EN' : 'FR';

  return (
    <header className="header">
      <div className="header__titles">
        <h1>{t('app.title')}</h1>
        <p>{t('app.tagline')}</p>
      </div>
      <div className="header__actions">
        <IconButton
          label={t('actions.refresh')}
          onClick={onRefresh}
          pulsing={refreshing}
        >
          <RefreshIcon />
        </IconButton>
        <IconButton label={t('actions.toggleLanguage')} onClick={toggleLocale}>
          <span className="lang-badge">{otherLang}</span>
        </IconButton>
        <IconButton label={t('actions.toggleTheme')} onClick={toggleTheme}>
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </IconButton>
      </div>
    </header>
  );
}
