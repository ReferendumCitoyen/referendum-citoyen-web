import { useTranslation } from 'react-i18next';
import { APK_URL, APP_STORE_URL, PLAY_STORE_URL } from '../config';
import { DownloadIcon } from '../icons';

export function DownloadSection() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'en' ? 'en' : 'fr';
  const playBadge =
    `${import.meta.env.BASE_URL}google-play-badge-${lang}.svg`;
  const appStoreBadge = `${import.meta.env.BASE_URL}app-store-badge-${lang}.svg`;
  return (
    <section className="section">
      <h2>{t('download.title')}</h2>
      <div className="download">
        <p style={{ margin: 0 }}>{t('download.intro')}</p>
        <div className="download__row">
          <a className="btn-primary" href={APK_URL} rel="noreferrer">
            <DownloadIcon /> {t('actions.downloadApk')}
          </a>
          <a
            className="btn-badge"
            href={APP_STORE_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={t('actions.getOnAppStore')}
          >
            <img src={appStoreBadge} alt={t('actions.getOnAppStore')} />
          </a>
          <a
            className="btn-badge"
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={t('actions.getOnGooglePlay')}
          >
            <img src={playBadge} alt={t('actions.getOnGooglePlay')} />
          </a>
        </div>
      </div>
    </section>
  );
}
