import { useTranslation } from 'react-i18next';
import { tallyQuestion } from '../lib/results';
import { CheckIcon } from '../icons';
import type { ProposalQuestion, ProposalStatus } from '../types/proposal';

interface Props {
  questions: ProposalQuestion[];
  votingResults: bigint[][];
  status: ProposalStatus;
  rankingBased: boolean;
  locale: string;
}

export function ResultsBars({
  questions,
  votingResults,
  status,
  rankingBased,
  locale,
}: Props) {
  const { t } = useTranslation();
  const fmt = new Intl.NumberFormat(locale);

  if (status === 'upcoming') {
    return (
      <div>
        <p style={{ color: 'var(--fg-muted)', fontStyle: 'italic' }}>
          {t('card.votingNotStarted')}
        </p>
        {questions.map((q, i) => (
          <section key={i} className="question">
            <h4 className="question__title">{q.title}</h4>
            <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
              {q.variants.map((v, j) => (
                <li key={j}>{v}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div>
      {questions.map((q, i) => {
        const tally = tallyQuestion(votingResults[i] ?? [], q.variants);
        return (
          <section key={i} className="question">
            <h4 className="question__title">{q.title}</h4>
            {tally.options.map((opt, j) => {
              const isWinner =
                status === 'past' && tally.winnerIndex === j;
              return (
                <div
                  key={j}
                  className={`option ${isWinner ? 'option--winner' : ''}`}
                >
                  <span className="option__label">
                    {rankingBased && (
                      <strong style={{ marginRight: '0.25rem' }}>#{opt.rank}</strong>
                    )}
                    {isWinner && <CheckIcon width={14} height={14} aria-label={t('card.winner')} />}
                    {opt.label}
                  </span>
                  <span className="option__count">
                    {tally.total === 0n
                      ? t('card.noResults')
                      : `${opt.percent}% · ${fmt.format(Number(opt.count))}`}
                  </span>
                  <div className="option__bar">
                    <div
                      className="option__bar-fill"
                      style={{ width: `${opt.percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
