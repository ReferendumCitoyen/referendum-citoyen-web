import type { ReactNode } from 'react';

interface Props {
  title: string;
  children: ReactNode;
  count: number;
}

export function ProposalSection({ title, children, count }: Props) {
  if (count === 0) return null;
  return (
    <section className="section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
