import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ALLOWED_IDS } from './config';
import { useProposals } from './hooks/useProposals';
import { useLocale } from './hooks/useLocale';
import { parseHashIds } from './lib/hashIds';
import { classifyStatus, nowSeconds } from './lib/status';
import { Header } from './components/Header';
import { ProposalSection } from './components/ProposalSection';
import { ProposalCard } from './components/ProposalCard';
import { ProposalSkeleton } from './components/ProposalSkeleton';
import { DownloadSection } from './components/DownloadSection';
import { ErrorBanner } from './components/ErrorBanner';
import type { ProposalState, ProposalStatus } from './types/proposal';

type Bucket = ProposalStatus | 'loading';

export default function App() {
  const { t } = useTranslation();
  const { locale } = useLocale();

  // Parse hash once on mount. Spec: don't subscribe to hashchange.
  const ids = useMemo(
    () => parseHashIds(window.location.hash, ALLOWED_IDS),
    [],
  );

  const { byId, refresh, anyLoading } = useProposals(ids);

  const buckets: Record<Bucket, Array<{ id: string; state: ProposalState }>> = {
    loading: [],
    upcoming: [],
    current: [],
    past: [],
  };

  for (const id of ids) {
    const state = byId.get(id);
    if (!state) continue;
    if (state.status === 'loading') {
      buckets.loading.push({ id, state });
    } else if (state.status === 'error') {
      // Errors land in the "loading" bucket at the top so users see them
      // surfaced first; ProposalCard renders the error UI.
      buckets.loading.push({ id, state });
    } else {
      const b = classifyStatus(
        state.data.startTimestamp,
        state.data.duration,
        nowSeconds(),
      );
      buckets[b].push({ id, state });
    }
  }

  const allFailedInitially = ids.every((id) => byId.get(id)?.status === 'error');
  const someFailed =
    !allFailedInitially &&
    ids.some((id) => byId.get(id)?.status === 'error');
  const failCount = ids.filter((id) => byId.get(id)?.status === 'error').length;

  return (
    <main className="app">
      <Header onRefresh={refresh} refreshing={anyLoading} />

      {allFailedInitially && (
        <ErrorBanner message={t('errors.loadAll')} onRetry={refresh} />
      )}
      {someFailed && (
        <ErrorBanner
          message={t('errors.loadSome', { count: failCount })}
          onRetry={refresh}
        />
      )}

      <ProposalSection
        title={t('sections.unsorted')}
        count={buckets.loading.length}
      >
        {buckets.loading.map(({ id, state }) =>
          state.status === 'loading' ? (
            <ProposalSkeleton key={id} />
          ) : (
            <ProposalCard
              key={id}
              id={id}
              state={state}
              locale={locale}
              onRetry={refresh}
            />
          ),
        )}
      </ProposalSection>

      <ProposalSection
        title={t('sections.current')}
        count={buckets.current.length}
      >
        {buckets.current.map(({ id, state }) => (
          <ProposalCard
            key={id}
            id={id}
            state={state}
            locale={locale}
            onRetry={refresh}
          />
        ))}
      </ProposalSection>

      <ProposalSection
        title={t('sections.upcoming')}
        count={buckets.upcoming.length}
      >
        {buckets.upcoming.map(({ id, state }) => (
          <ProposalCard
            key={id}
            id={id}
            state={state}
            locale={locale}
            onRetry={refresh}
          />
        ))}
      </ProposalSection>

      <ProposalSection
        title={t('sections.past')}
        count={buckets.past.length}
      >
        {buckets.past.map(({ id, state }) => (
          <ProposalCard
            key={id}
            id={id}
            state={state}
            locale={locale}
            onRetry={refresh}
          />
        ))}
      </ProposalSection>

      <DownloadSection />

      <footer className="app-footer">
        {t('footer.license')}{' '}
        <a
          href="https://www.gnu.org/licenses/agpl-3.0.html"
          target="_blank"
          rel="noopener noreferrer"
        >
          AGPL-3.0
        </a>
      </footer>
    </main>
  );
}
