import { useTranslation } from 'react-i18next';
import { AlertIcon, RefreshIcon } from '../icons';
import { IconButton } from './IconButton';

interface Props {
  message: string;
  onRetry: () => void;
}

export function ErrorBanner({ message, onRetry }: Props) {
  const { t } = useTranslation();
  return (
    <div className="error-banner" role="alert">
      <AlertIcon aria-hidden />
      <span style={{ flex: 1 }}>{message}</span>
      <IconButton label={t('actions.retry')} onClick={onRetry}>
        <RefreshIcon />
      </IconButton>
    </div>
  );
}
