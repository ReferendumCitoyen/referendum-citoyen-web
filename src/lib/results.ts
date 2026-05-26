export interface OptionTally {
  label: string;
  count: bigint;
  percent: number;
  rank: number;
}

export interface QuestionTally {
  total: bigint;
  options: OptionTally[];
  winnerIndex: number | null;
}

export function tallyQuestion(
  rawCounts: readonly bigint[],
  labels: readonly string[],
): QuestionTally {
  const counts = labels.map((_, i) => rawCounts[i] ?? 0n);
  const total = counts.reduce((sum, c) => sum + c, 0n);

  const ordered = counts
    .map((count, i) => ({ count, i }))
    .sort((a, b) => {
      if (a.count === b.count) return a.i - b.i;
      return b.count > a.count ? 1 : -1;
    });

  const rankOf = new Map<number, number>();
  ordered.forEach((entry, idx) => rankOf.set(entry.i, idx + 1));

  const options: OptionTally[] = counts.map((count, i) => ({
    label: labels[i],
    count,
    percent:
      total === 0n
        ? 0
        : Math.round((Number(count) / Number(total)) * 1000) / 10,
    rank: rankOf.get(i)!,
  }));

  const winnerIndex = total === 0n ? null : ordered[0].i;
  return { total, options, winnerIndex };
}

export function totalVoters(
  votingResults: readonly (readonly bigint[])[],
): number {
  let max = 0n;
  for (const row of votingResults) {
    const sum = row.reduce((acc, c) => acc + c, 0n);
    if (sum > max) max = sum;
  }
  return Number(max);
}
