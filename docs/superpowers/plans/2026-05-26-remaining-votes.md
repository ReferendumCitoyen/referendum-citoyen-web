# Remaining-votes + Voter-count Summary Line Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show, on each proposal card, a proposal-level line with the number of actual voters and (for non-closed polls) the number of remaining provisioned votes.

**Architecture:** Remaining votes come from the relayer per id (`GET /v2/count-remaining-votes/{id}`, fetched alongside the existing on-chain call and swallowed on failure). Actual voters are derived from the on-chain `votingResults` we already fetch. A new `<p className="proposal-stats">` line in `ProposalCard` renders both, using pluralized + locale-formatted i18n strings.

**Tech Stack:** React 18 + TypeScript, Vite, Vitest (jsdom), react-i18next, ethers (existing).

**Spec:** `docs/superpowers/specs/2026-05-26-remaining-votes-design.md`

---

## File Structure

| File | Responsibility | Change |
|------|----------------|--------|
| `src/lib/results.ts` | Pure tally/aggregation helpers | Add `totalVoters()` |
| `src/lib/results.test.ts` | Tests for results helpers | Add `totalVoters` tests |
| `src/config.ts` | Static config constants | Add `RELAYER_BASE` |
| `src/lib/relayer.ts` | Relayer HTTP client | **New** — `getRemainingVotes()` |
| `src/lib/relayer.test.ts` | Tests for relayer client | **New** |
| `src/types/proposal.ts` | Domain types | Add `remainingVotes?: number` to `ProposalInfo` |
| `src/hooks/useProposals.ts` | Fetch + poll orchestration | Fetch remaining in parallel, merge into data |
| `src/hooks/useProposals.test.tsx` | Hook tests | Stub `relayer.getRemainingVotes` |
| `src/i18n/en.json`, `src/i18n/fr.json` | Translations | Add `card.voters`/`card.votesAvailable`, drop `card.totalVotes` |
| `src/components/ProposalCard.tsx` | Card rendering | Add `.proposal-stats` summary line |
| `src/styles/app.css` | Styles | Add `.proposal-stats`, tweak `.proposal-dates` margin |

---

### Task 1: `totalVoters` aggregation helper

**Files:**
- Modify: `src/lib/results.ts`
- Test: `src/lib/results.test.ts`

- [ ] **Step 1: Write the failing tests**

Append to `src/lib/results.test.ts` (add `totalVoters` to the existing import from `./results`):

```ts
describe('totalVoters', () => {
  it('sums variant counts for a single-question poll', () => {
    expect(totalVoters([[10n, 30n, 60n]])).toBe(100);
  });

  it('returns the max question total when questions differ', () => {
    expect(totalVoters([[5n, 5n], [3n, 2n, 1n]])).toBe(10);
  });

  it('returns 0 for no questions', () => {
    expect(totalVoters([])).toBe(0);
  });

  it('returns 0 when all counts are zero', () => {
    expect(totalVoters([[0n, 0n]])).toBe(0);
  });
});
```

Change the import line at the top of the file from:

```ts
import { tallyQuestion } from './results';
```

to:

```ts
import { tallyQuestion, totalVoters } from './results';
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/lib/results.test.ts`
Expected: FAIL — `totalVoters is not a function` / not exported.

- [ ] **Step 3: Implement `totalVoters`**

Append to `src/lib/results.ts`:

```ts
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/lib/results.test.ts`
Expected: PASS (all `tallyQuestion` + `totalVoters` tests green).

- [ ] **Step 5: Commit**

```bash
git add src/lib/results.ts src/lib/results.test.ts
git commit -m "feat: add totalVoters aggregation helper"
```

---

### Task 2: Relayer client `getRemainingVotes`

**Files:**
- Modify: `src/config.ts`
- Create: `src/lib/relayer.ts`
- Test: `src/lib/relayer.test.ts`

- [ ] **Step 1: Add the relayer base URL to config**

Append to `src/config.ts`:

```ts
export const RELAYER_BASE =
  'https://api.freedomtool.org/integrations/proof-verification-relayer';
```

- [ ] **Step 2: Write the failing tests**

Create `src/lib/relayer.test.ts`:

```ts
import { describe, it, expect, afterEach, vi } from 'vitest';
import { getRemainingVotes } from './relayer';

afterEach(() => vi.restoreAllMocks());

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('getRemainingVotes', () => {
  it('parses vote_count from a successful response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        data: { id: '49', type: 'vote_count', attributes: { vote_count: 498 } },
        included: [],
      }),
    );
    await expect(getRemainingVotes('49')).resolves.toBe(498);
  });

  it('throws on a non-OK status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('nope', { status: 500 }),
    );
    await expect(getRemainingVotes('49')).rejects.toThrow();
  });

  it('throws on a malformed body', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ data: { attributes: {} } }),
    );
    await expect(getRemainingVotes('49')).rejects.toThrow();
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test -- src/lib/relayer.test.ts`
Expected: FAIL — cannot resolve `./relayer` / `getRemainingVotes` not exported.

- [ ] **Step 4: Implement the client**

Create `src/lib/relayer.ts`:

```ts
import { RELAYER_BASE } from '../config';

interface RemainingVotesResponse {
  data?: { attributes?: { vote_count?: number } };
}

/**
 * Remaining provisioned votes for a proposal, per the relayer.
 * Note: the relayer field is named `vote_count` but represents the
 * *remaining* count (gas-funded capacity minus votes already cast).
 */
export async function getRemainingVotes(id: string): Promise<number> {
  const resp = await fetch(
    `${RELAYER_BASE}/v2/count-remaining-votes/${id}`,
    { method: 'GET', headers: { Accept: 'application/json' } },
  );
  if (!resp.ok) {
    throw new Error(`Relayer ${resp.status} for proposal ${id}`);
  }
  const body = (await resp.json()) as RemainingVotesResponse;
  const count = body.data?.attributes?.vote_count;
  if (typeof count !== 'number') {
    throw new Error(`Relayer: malformed remaining-votes response for ${id}`);
  }
  return count;
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- src/lib/relayer.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 6: Commit**

```bash
git add src/config.ts src/lib/relayer.ts src/lib/relayer.test.ts
git commit -m "feat: add relayer client for remaining vote counts"
```

---

### Task 3: Wire remaining votes into `useProposals`

**Files:**
- Modify: `src/types/proposal.ts`
- Modify: `src/hooks/useProposals.ts`
- Test: `src/hooks/useProposals.test.tsx`

- [ ] **Step 1: Add the field to the domain type**

In `src/types/proposal.ts`, inside the `ProposalInfo` interface, add after `votingResults: bigint[][];`:

```ts
  votingResults: bigint[][];
  remainingVotes?: number;
```

- [ ] **Step 2: Stub the relayer in the hook test**

In `src/hooks/useProposals.test.tsx`, add this import after the existing `import * as rarimo` line:

```ts
import * as relayer from '../lib/relayer';
```

Then change the `beforeEach` block from:

```ts
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
```

to:

```ts
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.spyOn(relayer, 'getRemainingVotes').mockResolvedValue(0);
  });
```

- [ ] **Step 3: Run the hook tests (still green, now without real network)**

Run: `npm test -- src/hooks/useProposals.test.tsx`
Expected: PASS — the new spy is currently unused by the implementation but harmless.

- [ ] **Step 4: Fetch remaining in parallel and merge it**

In `src/hooks/useProposals.ts`, add the import near the other lib imports (after the `getProposalInfo` import):

```ts
import { getProposalInfo } from '../lib/rarimo';
import { getRemainingVotes } from '../lib/relayer';
```

Then replace this block:

```ts
    const settled = await Promise.allSettled(
      stableIdsRef.current.map((id) => getProposalInfo(id).then((data) => ({ id, data }))),
    );
```

with:

```ts
    const settled = await Promise.allSettled(
      stableIdsRef.current.map((id) =>
        Promise.all([
          getProposalInfo(id),
          // Relayer is best-effort: a failure must not fail the card.
          getRemainingVotes(id).catch(() => undefined),
        ]).then(([data, remainingVotes]) => ({
          id,
          data: { ...data, remainingVotes },
        })),
      ),
    );
```

- [ ] **Step 5: Run the hook tests to verify they pass**

Run: `npm test -- src/hooks/useProposals.test.tsx`
Expected: PASS — all 5 existing tests green; proposals resolve to `ready` and now carry `remainingVotes: 0`.

- [ ] **Step 6: Commit**

```bash
git add src/types/proposal.ts src/hooks/useProposals.ts src/hooks/useProposals.test.tsx
git commit -m "feat: fetch remaining votes alongside on-chain proposal info"
```

---

### Task 4: Translation strings

**Files:**
- Modify: `src/i18n/en.json`
- Modify: `src/i18n/fr.json`

Pluralization uses i18next's `_one`/`_other` suffix convention; the display value is passed pre-formatted as `{{formatted}}` so locale digit grouping is preserved, while `count` drives plural selection.

- [ ] **Step 1: Update English strings**

In `src/i18n/en.json`, in the `"card"` object, replace this line:

```json
    "totalVotes": "{{count}} votes",
```

with:

```json
    "voters_one": "{{formatted}} voter",
    "voters_other": "{{formatted}} voters",
    "votesAvailable_one": "{{formatted}} available",
    "votesAvailable_other": "{{formatted}} available",
```

- [ ] **Step 2: Update French strings**

In `src/i18n/fr.json`, in the `"card"` object, replace this line:

```json
    "totalVotes": "{{count}} votes",
```

with:

```json
    "voters_one": "{{formatted}} votant",
    "voters_other": "{{formatted}} votants",
    "votesAvailable_one": "{{formatted}} disponible",
    "votesAvailable_other": "{{formatted}} disponibles",
```

- [ ] **Step 3: Verify JSON is valid**

Run: `node -e "JSON.parse(require('fs').readFileSync('src/i18n/en.json','utf8')); JSON.parse(require('fs').readFileSync('src/i18n/fr.json','utf8')); console.log('ok')"`
Expected: prints `ok`.

- [ ] **Step 4: Commit**

```bash
git add src/i18n/en.json src/i18n/fr.json
git commit -m "feat: add voters/remaining-votes translation strings"
```

---

### Task 5: Render the summary line in `ProposalCard`

**Files:**
- Modify: `src/components/ProposalCard.tsx`
- Modify: `src/styles/app.css`

- [ ] **Step 1: Import the helper**

In `src/components/ProposalCard.tsx`, add `totalVoters` to the existing results import. Change:

```ts
import { ResultsBars } from './ResultsBars';
```

to add a new import line right after it:

```ts
import { ResultsBars } from './ResultsBars';
import { totalVoters } from '../lib/results';
```

- [ ] **Step 2: Compute the figures**

In the `ProposalCard` function, after the line `const hasImage = Boolean(data.imageCID);`, add:

```ts
  const hasImage = Boolean(data.imageCID);
  const numberFmt = new Intl.NumberFormat(locale);
  const voters = totalVoters(data.votingResults);
  const showRemaining = status !== 'past' && data.remainingVotes !== undefined;
```

- [ ] **Step 3: Render the summary line**

In the same file, immediately after the closing `</p>` of the `proposal-dates` paragraph (the block rendering `t('card.starts')` … `t('card.ends')`), insert:

```tsx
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
```

- [ ] **Step 4: Add styles**

In `src/styles/app.css`, change the `.proposal-dates` rule from:

```css
.proposal-dates { color: var(--fg-muted); font-size: 0.875rem; margin: 0 0 1rem; }
```

to:

```css
.proposal-dates { color: var(--fg-muted); font-size: 0.875rem; margin: 0 0 0.25rem; }
.proposal-stats {
  color: var(--fg-muted);
  font-size: 0.875rem;
  margin: 0 0 1rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
```

- [ ] **Step 5: Typecheck + build**

Run: `npm run build`
Expected: PASS — `tsc -b` reports no errors (confirms `data.remainingVotes` is typed and the JSX compiles) and `vite build` succeeds.

- [ ] **Step 6: Commit**

```bash
git add src/components/ProposalCard.tsx src/styles/app.css
git commit -m "feat: show voters and remaining votes on proposal cards"
```

---

### Task 6: Full verification

**Files:** none (verification only).

- [ ] **Step 1: Run the full test suite**

Run: `npm test`
Expected: PASS — all suites green (results, relayer, useProposals, plus existing cache/hashIds/status/locale/theme).

- [ ] **Step 2: Production build**

Run: `npm run build`
Expected: PASS — no TypeScript errors, Vite build completes.

- [ ] **Step 3: Manual visual check**

Run: `npm run dev`, open the served URL (default `http://localhost:5173`). With no hash, the configured IDs (49, 48, 47, 25) load. Confirm:
  - Each card shows `👥 N voters` under the date line.
  - Open/upcoming cards also show `· M available` (e.g. #49 ≈ `498 available`).
  - Closed/past cards show voters only (no "available").
  - Toggling language (FR ⇄ EN) updates both labels; numbers keep locale grouping.

Stop the dev server when done (Ctrl-C).

- [ ] **Step 4: Final confirmation**

No commit needed if Tasks 1–5 were each committed. Confirm `git status` is clean and `git log --oneline -6` shows the feature commits.

---

## Self-Review

**Spec coverage:**
- Remaining votes via per-id `count-remaining-votes` → Task 2 (client) + Task 3 (wiring). ✓
- Actual voters derived on-chain (`max` per-question total) → Task 1 (`totalVoters`) + Task 5 (rendering). ✓
- `remainingVotes?: number` on `ProposalInfo`, cache round-trips → Task 3. ✓
- Graceful degradation (relayer failure ⇒ voters only, card not failed) → Task 3 `.catch(() => undefined)`. ✓
- Summary line under dates; voters always, remaining only when `status !== 'past'` and defined → Task 5. ✓
- Pluralized + locale-formatted i18n, `card.totalVotes` removed → Task 4 + Task 5. ✓
- Tests: relayer (ok/non-ok/malformed), `totalVoters` (single/multi/empty/zero), hook stub → Tasks 1–3. ✓
- Closed polls show voters only → `showRemaining` gate in Task 5. ✓

**Placeholder scan:** No TBD/TODO; every code step shows full code and exact commands. ✓

**Type consistency:** `getRemainingVotes(id: string): Promise<number>` (Task 2) is called with `.catch(() => undefined)` and destructured as `remainingVotes` (Task 3); `ProposalInfo.remainingVotes?: number` (Task 3) is read in Task 5 with a `!` after the `!== undefined` guard. `totalVoters(votingResults)` returns `number`, formatted via `Intl.NumberFormat` and passed as `count`/`formatted` to `t()`. i18n keys `card.voters` / `card.votesAvailable` use `_one`/`_other` and `{{formatted}}` consistently across en/fr. ✓
