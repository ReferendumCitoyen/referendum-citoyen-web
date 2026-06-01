import { useTranslation } from 'react-i18next';
import { APK_URL, PLAY_STORE_URL } from '../config';
import { AppleIcon, DownloadIcon } from '../icons';
import { IconButton } from './IconButton';

export function DownloadSection() {
  const { t, i18n } = useTranslation();
  const playBadge =
    `${import.meta.env.BASE_URL}google-play-badge-${
      i18n.language === 'en' ? 'en' : 'fr'
    }.svg`;
  return (
    <section className="section">
      <h2>{t('download.title')}</h2>
      <div className="download">
        <p style={{ margin: 0 }}>{t('download.intro')}</p>
        <div className="download__row">
          <a className="btn-primary" href={APK_URL} rel="noreferrer">
            <DownloadIcon /> {t('actions.downloadApk')}
          </a>
          <IconButton label={t('actions.iosComingSoon')} disabled>
            <AppleIcon />
          </IconButton>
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
