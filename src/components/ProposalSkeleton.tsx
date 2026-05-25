export function ProposalSkeleton() {
  return (
    <article className="proposal-card" aria-busy="true">
      <div className="proposal-card__body proposal-card__body--with-image">
        <div className="skeleton skeleton--img" />
        <div>
          <div className="skeleton skeleton--line" style={{ width: '70%', height: '1.5em' }} />
          <div className="skeleton skeleton--line" style={{ width: '40%' }} />
          <div className="skeleton skeleton--line" style={{ width: '100%' }} />
          <div className="skeleton skeleton--line" style={{ width: '90%' }} />
          <div className="skeleton skeleton--line" style={{ width: '60%' }} />
        </div>
      </div>
    </article>
  );
}
