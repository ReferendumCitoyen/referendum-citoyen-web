# Design: Remaining-votes + voter-count summary line

Date: 2026-05-26

## Goal

For each proposal card, show two figures on a proposal-level summary line:

- **Actual voters** — how many people have already voted.
- **Remaining votes** — how many more votes the funded gas can still pay for (provisioned capacity, after every creator top-up).

Open/upcoming polls show both (`👥 2 voters · 498 available`). Closed (past)
polls show voters only, since remaining capacity is moot once a poll ends.

## Data sources

Both numbers are reconciled against external state; neither is a static
on-chain constant.

### Remaining votes — relayer, per id

`GET {RELAYER_BASE}/v2/count-remaining-votes/{id}`

```
{"data":{"id":"49","type":"vote_count","attributes":{"vote_count":498}},"included":[]}
```

- `data.attributes.vote_count` is the **remaining** provisioned count (the field
  name is misleading; #49 → 498 confirms it is "remaining", not "cast").
- The relayer already sums every `ProposalCreated` + `addFundsToProposal`
  (top-up) event and recomputes against the live gas price, so we do not derive
  it from chain ourselves.
- Verified live (2026-05-26): #49→498, #48→39, #47→53, #25→52.
- `RELAYER_BASE = https://api.freedomtool.org/integrations/proof-verification-relayer`

**Why per-id and not the bulk `/v2/proposals` list:** the bulk list returns only
the 15 most recent proposals (IDs 35–49 at probe time) and **omits id 25**, which
is in our `ALLOWED_IDS`. The per-id endpoint works for every configured id and
maps cleanly onto the existing per-id fetch loop. (`/v2/proposals/{id}` 404s — the
list endpoint is bulk-only.)

### Actual voters — on-chain, derived

Computed from the `votingResults: bigint[][]` already fetched per proposal:

```
totalVoters = max over questions q of ( sum of variant counts in q )
```

Every voter answers all questions in a single submission, so per-question totals
are equal; `max` is exact for single-question polls and a safe proxy otherwise.

**Why on-chain and not the relayer `votes_count`:** the relayer exposes
`votes_count` only via the bulk `/v2/proposals` list, which omits id 25. Deriving
voters on-chain is uniform across all ids and agrees with the relayer where both
exist (#49 = 2 on-chain and via `votes_count`).

## Components / changes

| File | Change |
|------|--------|
| `src/config.ts` | Add `RELAYER_BASE` constant. |
| `src/lib/relayer.ts` (new) | `getRemainingVotes(id: string): Promise<number>` — fetch + parse `data.attributes.vote_count`; throw on non-OK or malformed shape. |
| `src/lib/results.ts` | Add pure `totalVoters(votingResults: bigint[][]): number`. |
| `src/types/proposal.ts` | Add `remainingVotes?: number` to `ProposalInfo` (optional → cache round-trips, graceful when relayer is down). |
| `src/hooks/useProposals.ts` | Per id, fetch on-chain **and** `getRemainingVotes(id).catch(() => undefined)` in parallel; merge result into the data object. |
| `src/components/ProposalCard.tsx` | New `<p className="proposal-stats">` under the dates line. |
| `src/i18n/en.json`, `src/i18n/fr.json` | Add `card.voters` (pluralized) and `card.votesAvailable`; remove the unused `card.totalVotes`. |
| `src/styles/app.css` | `.proposal-stats` rule (muted, small — mirrors `.proposal-dates`). |

### Rendering rule (ProposalCard)

The summary line sits between `.proposal-dates` and the description, so it renders
for every status (including `upcoming`, where `ResultsBars` returns early).

- Always: `👥 {{count}} voters` via `card.voters` (pluralized).
- Append ` · {{count}} available` (`card.votesAvailable`) only when
  `status !== 'past'` **and** `remainingVotes` is defined.

Voters is computed in the card via `totalVoters(data.votingResults)`. Counts are
formatted with the existing `Intl.NumberFormat(locale)`.

## Data flow & error handling

On-chain + IPFS fetch is unchanged. The relayer call runs alongside it inside the
existing `Promise.allSettled` loop:

```
const [data, remainingVotes] = await Promise.all([
  getProposalInfo(id),
  getRemainingVotes(id).catch(() => undefined),
]);
return { id, data: { ...data, remainingVotes } };
```

- Relayer failure → `remainingVotes` is `undefined` → card shows voters only; no
  error is surfaced and the card is not marked failed.
- A failed `getProposalInfo` still fails the card exactly as today.
- Remaining refreshes on the existing 20s visibility-aware poll cycle; the cached
  value (incl. `remainingVotes`) is shown until the next refresh resolves.

## Testing

- `src/lib/relayer.test.ts` (new): mocked `fetch` — OK parse returns the number;
  non-OK status throws; malformed shape throws.
- `src/lib/results.test.ts`: `totalVoters` for single-question, multi-question
  (unequal totals → max), and empty `[]`.
- `src/hooks/useProposals.test.tsx`: spy on `relayer.getRemainingVotes` (resolve a
  number) so the suite does not hit the network and so a "ready" state carries
  `remainingVotes`. Existing assertions (loading→ready, error, background-refresh,
  hidden-skip, manual-refresh) stay green because the relayer call is swallowed on
  failure.

## Out of scope

- The `predict` endpoints (amount↔votes) and any top-up UI.
- Per-option / per-variant remaining breakdowns (relayer exposes only an aggregate).
- Switching results bars off-chain — the bars still need per-variant counts that
  only the chain provides.
