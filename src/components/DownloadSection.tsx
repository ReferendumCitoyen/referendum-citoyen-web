import { useTranslation } from 'react-i18next';
import { APK_URL, PLAY_STORE_URL } from '../config';
import { AndroidIcon, AppleIcon, DownloadIcon } from '../icons';
import { IconButton } from './IconButton';

export function DownloadSection() {
  const { t } = useTranslation();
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
          <span className="tooltip-wrap">
            <a
              className="icon-btn"
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noreferrer"
              aria-label={t('actions.getOnGooglePlay')}
              title={t('actions.getOnGooglePlay')}
            >
              <AndroidIcon />
            </a>
            <span role="tooltip">{t('actions.getOnGooglePlay')}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
