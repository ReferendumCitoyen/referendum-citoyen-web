# Rarimo Votes Web — Design

Status: draft
Author: brainstorming session 2026-05-24

## Goal

Build a static website, hosted on GitHub Pages, that displays a curated list
of Rarimo proposals (votes) in three sections — **current**, **upcoming**, and
**past** — using the same Rarimo Mainnet data the `referendum-citoyen-react-native`
app reads. The site is for *viewing results*, not voting; it also surfaces a
section to download the mobile app.

## Non-goals

- Casting a vote, registering an identity, or anything involving signatures
  or proofs. The site is read-only.
- Server-side rendering, backend, or build-time data baking. Everything runs
  in the browser at view time.
- Markdown rendering for proposal descriptions in v1 (plain paragraphs only).
- E2E tests. Unit tests for non-obvious logic only.

## Data sources

All three are CORS-open and used by the RN app:

- **Rarimo L2 RPC** — `https://l2.rarimo.com`. We call
  `ProposalsState.getProposalInfo(uint256)` on contract
  `0x9C4b84a940C9D3140a1F40859b3d4367DC8d099a` (the Mainnet `proposalStateAddress`).
- **IPFS gateway** — `https://ipfs.rarimo.com/ipfs/<cid>`. Each proposal's
  contract record contains an `ipfsCid` whose JSON document carries the title,
  description, options, and optional image CID.
- **GitHub Releases** — for the APK download URL (constant in `config.ts`).

Field shape comes from `@rarimo/rarime-rn-sdk` `types/proposal.ts`:

```ts
interface ProposalInfo {
  id: string;
  startTimestamp: bigint;
  duration: bigint;            // seconds
  imageCID: string;
  title: string;
  description?: string;
  questions: { title: string; description?: string; variants: string[] }[];
  votingResults: bigint[][];   // votingResults[i][j] = count for question i, option j
  rankingBased?: boolean;
  // ...plus contract addresses and criteria we don't render
}
```

We replicate the SDK's read-only path with a minimal ABI fragment, *not* the
SDK itself — the SDK pulls in React Native and Noir native bindings.

## Filter list (allowlist)

Hardcoded constant `ALLOWED_IDS = [49, 48, 47, 25]` in `src/config.ts`.

A `#ids=…` URL hash override lets a developer preview an arbitrary set without
a deploy (e.g. `https://…/#ids=50,49`). It is read **once** at mount; changing
the hash requires a reload. Malformed values are ignored with a console warn
and the default list is used. We use the **hash** (not the query string) so:

- GH Pages doesn't have to special-case query routing.
- The override is never sent to any server logs.

## Architecture & deploy

- **Stack:** Vite + React + TypeScript.
- **Bundle:** `npm run build` emits a fully static `dist/` directory.
- **Hosting:** GitHub Pages, served from the repository's Pages site (project
  page, so under `/referendum-citoyen-web/`). Vite is configured with
  `base: '/referendum-citoyen-web/'` so generated asset URLs resolve.
- **CI:** `.github/workflows/deploy.yml` checks out the repo on push to `main`,
  installs deps, runs `npm test` and `npm run build`, then uploads `dist/` via
  the official `actions/upload-pages-artifact` + `actions/deploy-pages` pair.

No runtime config, no environment variables, no secrets.

## Module layout

```
referendum-citoyen-web/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
├── public/favicon.svg
├── .github/workflows/deploy.yml
└── src/
    ├── main.tsx                 # React entry
    ├── App.tsx                  # Header + sections + download + footer
    ├── config.ts                # ALLOWED_IDS, RPC_URL, IPFS_URL, APK_URL, contract address
    ├── abi/
    │   └── ProposalsState.json  # Minimal ABI fragment: getProposalInfo only
    ├── lib/
    │   ├── rarimo.ts            # getProposalInfo(id): ethers read + IPFS fetch + shape into ProposalInfo
    │   ├── status.ts            # classifyStatus(startTimestamp, duration, now) -> 'upcoming'|'current'|'past'
    │   ├── results.ts           # tallyResults(votingResults, questions) -> per-question counts + percents
    │   └── cache.ts             # localStorage read/write with bigint reviver + ~10-min TTL
    ├── hooks/
    │   ├── useProposals.ts      # Per-id state map, initial fetch, 20s background refresh
    │   ├── useTheme.ts          # 'light'|'dark', light default, localStorage-persisted
    │   └── useLocale.ts         # 'fr'|'en', fr default, localStorage-persisted (wraps react-i18next)
    ├── i18n/
    │   ├── index.ts             # i18next init
    │   ├── fr.json
    │   └── en.json
    ├── components/
    │   ├── Header.tsx           # Title + IconButton(theme) + IconButton(lang) + IconButton(refresh)
    │   ├── IconButton.tsx       # <button> wrapper: SVG child, required aria-label, optional tooltip
    │   ├── ProposalSection.tsx  # One of: current/upcoming/past/unsorted; hidden if empty
    │   ├── ProposalCard.tsx     # Image, title, description, dates, status pill, ResultsBars
    │   ├── ResultsBars.tsx      # Per-question option bars + counts + winner highlight (past only)
    │   ├── ProposalSkeleton.tsx # Shimmer placeholder used while card is in loading state
    │   ├── ImageWithSpinner.tsx # Wraps <img>, shows spinner until onLoad, placeholder on onError
    │   ├── DownloadSection.tsx  # APK CTA + iOS/Android placeholder icons
    │   ├── ErrorBanner.tsx
    │   └── Spinner.tsx
    ├── icons/                   # Inline SVG components: sun, moon, globe, refresh, download, apple, android, clock, play, check, alert
    └── styles/
        ├── theme.css            # CSS variables for light + dark
        └── app.css              # Layout, components, animations (shimmer, spin)
```

One file per concern. Only `lib/rarimo.ts` and `abi/ProposalsState.json` import
`ethers`. Components stay framework-pure (no chain logic in render).

## Data flow

### Per-proposal state machine

`useProposals()` returns a `Map<id, ProposalState>`:

```ts
type ProposalState =
  | { status: 'loading' }
  | { status: 'ready';   data: ProposalInfo; refreshing: boolean; lastFetchedAt: number }
  | { status: 'error';   error: string;      retrying: boolean };
```

- `loading` — first paint with no cached data for this id. Card renders as a
  skeleton.
- `ready` — we have data. `refreshing` flips to `true` while a background
  fetch is in flight; card renders content with a corner spinner during that
  window. **`ready` is sticky**: a background refresh failure never demotes a
  ready proposal back to `error`.
- `error` — initial fetch failed. Card shows a compact error block with a
  retry icon-button.

### Initial mount

1. Parse `window.location.hash` once for `#ids=<csv>`; fall back to
   `ALLOWED_IDS` if absent or malformed.
2. Read `cache.ts` keyed by the sorted id list. For each cached id, seed
   `ready` with the cached data and `refreshing: true` (the background fetch
   is about to start).
3. For each id without cached data, seed `loading`.
4. Kick off a `fetchAll()` round (see below).
5. Start the 20 s polling timer.
6. Register `visibilitychange` listener.

### `fetchAll()` round

1. If a round is already in flight, return immediately (no overlap).
2. Run `lib/rarimo.getProposalInfo(id)` for every id via `Promise.allSettled`.
3. For each id:
   - On success: replace `data`, set `refreshing: false`, update `lastFetchedAt`.
   - On failure during a **background** round: keep previous `ready` data, set
     `refreshing: false`, `console.warn`.
   - On failure during the **initial** round (no cached data): transition to
     `error`.
4. Write the successful subset to `cache.ts` (sorted-id key, 10-min TTL).

### Polling cadence

- Interval: 20 s, owned by `useProposals`.
- Skip a tick if `document.hidden` is `true`.
- Skip a tick if a round is already in flight.
- Manual refresh (header icon-button) calls `fetchAll()` immediately and
  resets the timer.

### Bucketing

`status.classifyStatus(startTimestamp, duration, nowSeconds)`:

| condition                                       | bucket   |
|-------------------------------------------------|----------|
| `now < startTimestamp`                          | upcoming |
| `startTimestamp ≤ now < startTimestamp + duration` | current  |
| `now ≥ startTimestamp + duration`               | past     |

A card in `loading` state has no `startTimestamp` yet, so it lives in a
sentinel **Unsorted** section at the top of the page. Once its fetch
resolves, it jumps to the correct bucket. Cache-seeded proposals already
have `startTimestamp` and `duration`, so they render directly in their
correct bucket on first paint (they never appear in Unsorted). Empty
sections are hidden.

### Results rendering

- **Upcoming** (`votingResults` is all zeros): show question titles + options
  with no bars; small "voting not started" note.
- **Current**: bars + counts, no winner highlight.
- **Past**: bars + counts, winner option highlighted with a check icon.
- **Ranking-based proposals** (`rankingBased: true`): same bars, but
  `ResultsBars` adds an ordinal rank prefix per option, ordered by count desc.
- Percentages are computed off the per-question total and rounded to one
  decimal; if the total is zero we show `—`.

### Image loading

`ImageWithSpinner` wraps `<img>` and tracks its own load/error state. Spinner
shows until `onLoad`; on `onError`, swap to a placeholder icon. This is fully
independent of the proposal fetch state — an image can still be loading after
the proposal data has rendered.

### Top-level loading indicator

A `refresh` icon in the header pulses whenever *any* proposal in the map has
`status: 'loading'` or `refreshing: true`. Clicking it triggers a manual
refresh. This is the global "data is moving" cue.

## Theming

- CSS-variables driven. `useTheme` writes `data-theme="light"|"dark"` on
  `<html>` and persists the choice to `localStorage["theme"]`.
- Default is **light**. We do **not** auto-follow `prefers-color-scheme` —
  explicit user control only.
- Single header icon toggle: sun when dark is active, moon when light is
  active.

## i18n

- `react-i18next`. French (`fr`) is default.
- `useLocale` persists to `localStorage["lang"]`.
- Single header icon toggle showing the *other* language's two-letter code as
  an icon-like glyph (e.g. shows "EN" while FR is active). Accessible label
  via `aria-label="Switch to English"`.
- All visible strings in `i18n/{fr,en}.json`. No hardcoded copy in components.
- Dates: `new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })`.
- Numbers: `new Intl.NumberFormat(locale)`.

## Icons-over-buttons policy

- All header actions, refresh, expand/collapse, retry, and store-link buttons
  render as `<IconButton>` (inline SVG + required `aria-label`).
- Visible tooltip on hover/focus (CSS-only `title` fallback + a styled tooltip
  on focus for keyboard users).
- The only **text** buttons are the APK download CTA (label needs to convey
  file size + version) and inline error-recovery actions where icon-only would
  be ambiguous.

## Responsive design

Mobile-first. The layout must look intentional on a narrow phone (320 px and
up) and on a desktop monitor (up to ~1440 px usable width). One CSS file
with mobile defaults plus `@media (min-width: …)` overrides — no separate
mobile build, no JS-driven breakpoints.

**Container.** `<main>` is centered with `max-width: 960px` and horizontal
padding that scales: `1rem` on phone, `2rem` from 720 px up.

**Header.** Title left, icon cluster (refresh, language, theme) right.
On narrow screens the title wraps to two lines if needed; icons stay on
one row. Icon buttons are minimum `44 × 44` px hit targets — comfortable
on touch.

**Sections.** Section headings full width. Empty sections hidden.

**Proposal cards.**
- Phone (< 720 px): one card per row, image renders full-width on top,
  text and results stack below.
- Desktop (≥ 720 px): card uses a two-column layout — image left
  (fixed `~240 px`), text + results right. If `imageCID` is missing the
  card collapses to single column.
- Results bars take full card width on both layouts; option labels wrap
  rather than truncate.

**Download section.** Buttons wrap to a vertical stack on phone, sit in a
row on desktop. Icon-only store placeholders stay icon-only at every
size.

**Typography.** Body 16 px / 1.5; headings scale via `clamp(…)` so they
don't get oversized on desktop or cramped on phone. Long titles never
overflow horizontally — `overflow-wrap: anywhere` on `.proposal-title`.

**Touch vs hover.** Tooltips are CSS-only and triggered by `:hover` and
`:focus-visible` so keyboard users on desktop still see them; on touch
devices the `aria-label` carries the same info. No hover-only affordances.

## Accessibility

- Every icon button has a translated `aria-label`.
- Status pills use icon + color (clock=upcoming, play=current, check=past) so
  color-blind users get the cue.
- Skeletons use `aria-busy="true"`.
- Focus rings remain visible in both themes (no `outline: none` without a
  replacement).
- Tab order follows visual order. No keyboard traps.

## Error handling

| Failure                                | UX                                                                   |
|----------------------------------------|----------------------------------------------------------------------|
| Initial fetch fails for **all** ids    | Top-level `ErrorBanner` + retry icon; show cached data marked stale  |
| Initial fetch fails for **some** ids   | Per-card `error` state with retry; small toast counts failures        |
| Background refresh fails               | Silent; `ready` cards keep data; console warn only                    |
| IPFS image load fails                  | Placeholder icon in card                                              |
| `#ids=…` malformed                     | Console warn, fall back to `ALLOWED_IDS`                              |
| Proposal id returns junk from RPC      | Treat as per-card error                                               |
| `localStorage` unavailable (private)   | Cache is a no-op; fetching works; theme/lang fall back to defaults    |

## Download section

- **APK:** primary CTA — `IconButton` with text label, links to `APK_URL` in
  `config.ts`. v1 points at a GitHub Releases asset; URL can be a placeholder
  until the first release.
- **iOS:** placeholder Apple icon, disabled state, `aria-label="Coming soon"`,
  tooltip explains.
- **Android (Play Store):** placeholder Android icon, disabled state, same.
- All three live in `DownloadSection.tsx`.

## Testing

Tests target only the non-obvious logic:

- `lib/status.ts` — boundary cases: `now === startTimestamp` is `current`,
  `now === startTimestamp + duration` is `past`, all-zero bigints classify
  consistently.
- `lib/results.ts` — single-choice tally, ranking-based ordering, zero-total
  handling, percentage rounding to one decimal.
- `lib/cache.ts` — bigint round-trip via reviver, TTL expiry, key derived
  from the sorted id list (order-independent).
- Hash parser — `#ids=49,48` parses, `#ids=`, `#ids=abc`, `#ids=49,abc,48`
  all fall back to the default with a warning.
- `hooks/useProposals.ts` (fake timers, mocked `rarimo.getProposalInfo`):
  - cache-first paint emits `ready+refreshing` synchronously
  - two ticks don't overlap (second is skipped if first hasn't resolved)
  - background failure preserves prior `ready` data
  - `visibilitychange → hidden` pauses polling; `visible` resumes it
  - manual refresh resets the 20 s timer
- Component tests are skipped in v1; we rely on `npm run build` + the GH
  Pages preview for visual smoke.

## Open questions resolved

- Allowlist source: hardcoded constant with `#ids=…` hash override.
- Download links: APK only at first; Apple + Google placeholder icons.
- Stack: Vite + React + TS.
- Results depth: full breakdown including IPFS image and description.

## Out of scope (revisit later)

- Markdown rendering for proposal descriptions.
- Per-proposal deep link (`#proposal=<id>` permalink with scroll-into-view).
- Tally pre-bake via GitHub Action (the Option B alternative we deferred).
- Analytics. None in v1.
