import { useTranslation } from 'react-i18next';
import { IPFS_GATEWAY } from '../config';
import { classifyStatus, nowSeconds } from '../lib/status';
import { ImageWithSpinner } from './ImageWithSpinner';
import { ResultsBars } from './ResultsBars';
import { totalVoters } from '../lib/results';
import { Spinner } from './Spinner';
import { ClockIcon, PlayIcon, CheckIcon, AlertIcon } from '../icons';
import { IconButton } from './IconButton';
import { RefreshIcon } from '../icons';
import type { ProposalState } from '../types/proposal';

interface Props {
  id: string;
  state: ProposalState;
  locale: string;
  onRetry: () => void;
}

export function ProposalCard({ id, state, locale, onRetry }: Props) {
  const { t } = useTranslation();

  if (state.status === 'error') {
    return (
      <article className="proposal-card">
        <div className="error-banner" role="alert">
          <AlertIcon aria-hidden />
          <span style={{ flex: 1 }}>
            #{id} — {t('errors.cardLoad')}
          </span>
          <IconButton label={t('actions.retry')} onClick={onRetry}>
            <RefreshIcon />
          </IconButton>
        </div>
      </article>
    );
  }

  if (state.status === 'loading') {
    return (
      <article className="proposal-card">
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
          <Spinner size={32} />
        </div>
      </article>
    );
  }

  const { data, refreshing } = state;
  const status = classifyStatus(
    data.startTimestamp,
    data.duration,
    nowSeconds(),
  );
  const dateFmt = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const startMs = Number(data.startTimestamp) * 1000;
  const endMs = Number(data.startTimestamp + data.duration) * 1000;
  const hasImage = Boolean(data.imageCID);
  const numberFmt = new Intl.NumberFormat(locale);
  const voters = totalVoters(data.votingResults);
  const showRemaining = status !== 'past' && data.remainingVotes !== undefined;

  return (
    <article className="proposal-card">
      {refreshing && (
        <span className="proposal-card__corner-spinner">
          <Spinner size={16} />
        </span>
      )}
      <div
        className={`proposal-card__body ${hasImage ? 'proposal-card__body--with-image' : ''}`}
      >
        {hasImage && (
          <ImageWithSpinner
            src={IPFS_GATEWAY + data.imageCID}
            alt={data.title}
          />
        )}
        <div>
          <StatusPill status={status} />
          <h3 className="proposal-title">{data.title}</h3>
          <p className="proposal-dates">
            {t('card.starts')}: {dateFmt.format(new Date(startMs))} · {t('card.ends')}:{' '}
            {dateFmt.format(new Date(endMs))}
          </p>
          <p className="proposal-stats">
            <span aria-hidden>👥</span>
            <span>
              {t('card.voters', { count: voters, formatted: numberFmt.format(voters) })}
              {showRemaining
                ? ` · ${t('card.votesAvailable', {
                    count: data.remainingVotes,
                    formatted: numberFmt.format(data.remainingVotes!),
                  })}`
                : ''}
            </span>
          </p>
          {data.description && (
            <p className="proposal-description">{data.description}</p>
          )}
          <ResultsBars
            questions={data.questions}
            votingResults={data.votingResults}
            status={status}
            rankingBased={data.rankingBased}
            locale={locale}
          />
        </div>
      </div>
    </article>
  );
}

function StatusPill({ status }: { status: 'upcoming' | 'current' | 'past' }) {
  const { t } = useTranslation();
  const Icon = status === 'upcoming' ? ClockIcon : status === 'current' ? PlayIcon : CheckIcon;
  return (
    <span className={`status-pill status-pill--${status}`}>
      <Icon /> {t(`status.${status}`)}
    </span>
  );
}
