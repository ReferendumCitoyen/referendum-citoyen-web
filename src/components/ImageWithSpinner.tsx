import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner } from './Spinner';
import { ImageOffIcon } from '../icons';

interface Props {
  src: string;
  alt: string;
}

export function ImageWithSpinner({ src, alt }: Props) {
  const { t } = useTranslation();
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');

  return (
    <div className="proposal-image">
      {state === 'loading' && (
        <div className="proposal-image__placeholder">
          <Spinner />
        </div>
      )}
      {state === 'error' && (
        <div className="proposal-image__placeholder">
          <ImageOffIcon />
          <div>{t('image.missing')}</div>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setState('loaded')}
        onError={() => setState('error')}
        style={{ display: state === 'loaded' ? 'block' : 'none' }}
      />
    </div>
  );
}
