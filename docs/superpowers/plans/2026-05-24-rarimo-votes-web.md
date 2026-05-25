# Rarimo Votes Web Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static GitHub Pages site that lists curated Rarimo Mainnet proposals (IDs 49, 48, 47, 25 with `#ids=` hash override) bucketed as current/upcoming/past, with full results, FR/EN toggle (FR default), light/dark toggle (light default), icon-driven UI, responsive layout, and a 20 s background refresh.

**Architecture:** Single-page Vite + React + TypeScript app. The browser calls `ProposalsState.getProposalInfo(id)` over Rarimo L2 RPC via ethers v6, then fetches per-proposal IPFS metadata. State per proposal is a small state machine (`loading | ready | error`) with `refreshing` flag for in-flight background polls. Cache-first paint via `localStorage`. Deployed as a static bundle to GitHub Pages from a GH Actions workflow.

**Tech Stack:** Vite, React 18, TypeScript, ethers v6, i18next + react-i18next, Vitest + @testing-library/react, GitHub Actions (`actions/deploy-pages`).

**Spec:** `docs/superpowers/specs/2026-05-24-rarimo-votes-web-design.md`

---

## Task 1: Scaffold the Vite + React + TS project

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `.gitignore`
- Create: `public/favicon.svg`

- [ ] **Step 1: Create `.gitignore`**

```
node_modules
dist
.DS_Store
*.local
.vite
coverage
```

- [ ] **Step 2: Create `package.json`**

```json
{
  "name": "referendum-citoyen-web",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "ethers": "^6.13.4",
    "i18next": "^23.16.5",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-i18next": "^15.1.3"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.4",
    "jsdom": "^25.0.1",
    "typescript": "^5.6.3",
    "vite": "^6.0.1",
    "vitest": "^2.1.5"
  }
}
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 4: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noEmit": true
  },
  "include": ["vite.config.ts", "vitest.config.ts"]
}
```

- [ ] **Step 5: Create `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/referendum-citoyen-web/',
});
```

- [ ] **Step 6: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
});
```

- [ ] **Step 7: Create `src/test-setup.ts`**

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 8: Create `index.html`**

```html
<!doctype html>
<html lang="fr" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/referendum-citoyen-web/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <title>Référendum Citoyen — Votes</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 9: Create `public/favicon.svg`** (a tiny placeholder — replace later)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#2563eb"/><path d="M9 17l4 4 10-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
```

- [ ] **Step 10: Create `src/main.tsx`**

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 11: Create placeholder `src/App.tsx`**

```tsx
export default function App() {
  return <main>Loading…</main>;
}
```

- [ ] **Step 12: Install and verify build**

Run: `npm install && npm run build`
Expected: `dist/` directory created, no type errors.

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "scaffold: vite + react + ts project"
```

---

## Task 2: Constants and ABI fragment

**Files:**
- Create: `src/config.ts`
- Create: `src/abi/ProposalsState.json`
- Create: `src/types/proposal.ts`

- [ ] **Step 1: Create `src/config.ts`**

```ts
export const ALLOWED_IDS = ['49', '48', '47', '25'] as const;

export const RPC_URL = 'https://l2.rarimo.com';
export const IPFS_GATEWAY = 'https://ipfs.rarimo.com/ipfs/';
export const PROPOSALS_STATE_ADDRESS =
  '0x9C4b84a940C9D3140a1F40859b3d4367DC8d099a';

export const POLL_INTERVAL_MS = 20_000;
export const CACHE_TTL_MS = 10 * 60 * 1000;

export const APK_URL =
  'https://github.com/owner/referendum-citoyen-react-native/releases/latest/download/referendum-citoyen.apk';

export const REPO_URL =
  'https://github.com/owner/referendum-citoyen-web';
```

- [ ] **Step 2: Create `src/abi/ProposalsState.json`** (minimal fragment — only `getProposalInfo`)

```json
[
  {
    "inputs": [{ "internalType": "uint256", "name": "proposalId_", "type": "uint256" }],
    "name": "getProposalInfo",
    "outputs": [
      {
        "components": [
          { "internalType": "address", "name": "proposalSMT", "type": "address" },
          { "internalType": "uint8", "name": "status", "type": "uint8" },
          {
            "components": [
              { "internalType": "uint64", "name": "startTimestamp", "type": "uint64" },
              { "internalType": "uint64", "name": "duration", "type": "uint64" },
              { "internalType": "uint256", "name": "multichoice", "type": "uint256" },
              { "internalType": "uint256[]", "name": "acceptedOptions", "type": "uint256[]" },
              { "internalType": "string", "name": "description", "type": "string" },
              { "internalType": "address[]", "name": "votingWhitelist", "type": "address[]" },
              { "internalType": "bytes[]", "name": "votingWhitelistData", "type": "bytes[]" }
            ],
            "internalType": "struct ProposalsState.ProposalConfig",
            "name": "config",
            "type": "tuple"
          },
          { "internalType": "uint256[8][]", "name": "votingResults", "type": "uint256[8][]" }
        ],
        "internalType": "struct ProposalsState.ProposalInfo",
        "name": "info_",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
]
```

- [ ] **Step 3: Create `src/types/proposal.ts`**

```ts
export interface ProposalQuestion {
  title: string;
  description?: string;
  variants: string[];
}

export interface IpfsProposalMetadata {
  title: string;
  description?: string;
  acceptedOptions: ProposalQuestion[];
  imageCid?: string;
  rankingBased?: boolean;
}

export interface ProposalInfo {
  id: string;
  startTimestamp: bigint;
  duration: bigint;
  imageCID: string;
  title: string;
  description: string;
  questions: ProposalQuestion[];
  rankingBased: boolean;
  votingResults: bigint[][];
}

export type ProposalStatus = 'upcoming' | 'current' | 'past';

export type ProposalState =
  | { status: 'loading' }
  | { status: 'ready'; data: ProposalInfo; refreshing: boolean; lastFetchedAt: number }
  | { status: 'error'; error: string; retrying: boolean };
```

- [ ] **Step 4: Verify it compiles**

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: config, ABI fragment, and proposal types"
```

---

## Task 3: `lib/status.ts` — bucket classification (TDD)

**Files:**
- Create: `src/lib/status.ts`
- Test: `src/lib/status.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, it, expect } from 'vitest';
import { classifyStatus } from './status';

describe('classifyStatus', () => {
  it('returns "upcoming" when now is before start', () => {
    expect(classifyStatus(100n, 50n, 99)).toBe('upcoming');
  });
  it('returns "current" exactly at start', () => {
    expect(classifyStatus(100n, 50n, 100)).toBe('current');
  });
  it('returns "current" mid-window', () => {
    expect(classifyStatus(100n, 50n, 120)).toBe('current');
  });
  it('returns "past" exactly at start + duration', () => {
    expect(classifyStatus(100n, 50n, 150)).toBe('past');
  });
  it('returns "past" after end', () => {
    expect(classifyStatus(100n, 50n, 9999)).toBe('past');
  });
  it('treats zero start + zero duration as past', () => {
    expect(classifyStatus(0n, 0n, 1)).toBe('past');
  });
});
```

- [ ] **Step 2: Run test, expect failure**

Run: `npx vitest run src/lib/status.test.ts`
Expected: FAIL — `Cannot find module './status'`.

- [ ] **Step 3: Implement `src/lib/status.ts`**

```ts
import type { ProposalStatus } from '../types/proposal';

export function classifyStatus(
  startTimestamp: bigint,
  duration: bigint,
  nowSeconds: number,
): ProposalStatus {
  const now = BigInt(Math.floor(nowSeconds));
  if (now < startTimestamp) return 'upcoming';
  if (now >= startTimestamp + duration) return 'past';
  return 'current';
}

export function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}
```

- [ ] **Step 4: Run tests, expect pass**

Run: `npx vitest run src/lib/status.test.ts`
Expected: PASS (6 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): classifyStatus with boundary tests"
```

---

## Task 4: `lib/results.ts` — tallying (TDD)

**Files:**
- Create: `src/lib/results.ts`
- Test: `src/lib/results.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { describe, it, expect } from 'vitest';
import { tallyQuestion } from './results';

describe('tallyQuestion', () => {
  it('returns counts and percentages for a non-zero question', () => {
    const tally = tallyQuestion(
      [10n, 30n, 60n],
      ['Yes', 'No', 'Maybe'],
    );
    expect(tally.total).toBe(100n);
    expect(tally.options).toEqual([
      { label: 'Yes', count: 10n, percent: 10, rank: 3 },
      { label: 'No', count: 30n, percent: 30, rank: 2 },
      { label: 'Maybe', count: 60n, percent: 60, rank: 1 },
    ]);
    expect(tally.winnerIndex).toBe(2);
  });

  it('rounds percentages to one decimal', () => {
    const tally = tallyQuestion([1n, 2n], ['A', 'B']);
    expect(tally.options[0].percent).toBe(33.3);
    expect(tally.options[1].percent).toBe(66.7);
  });

  it('returns zero total and null winner for all-zero counts', () => {
    const tally = tallyQuestion([0n, 0n], ['A', 'B']);
    expect(tally.total).toBe(0n);
    expect(tally.options.every((o) => o.percent === 0)).toBe(true);
    expect(tally.winnerIndex).toBeNull();
  });

  it('pads counts shorter than labels with zeros', () => {
    const tally = tallyQuestion([5n], ['A', 'B', 'C']);
    expect(tally.options).toHaveLength(3);
    expect(tally.options[1].count).toBe(0n);
    expect(tally.options[2].count).toBe(0n);
  });

  it('breaks rank ties by original index (stable)', () => {
    const tally = tallyQuestion([5n, 5n], ['A', 'B']);
    expect(tally.options[0].rank).toBe(1);
    expect(tally.options[1].rank).toBe(2);
  });
});
```

- [ ] **Step 2: Run test, expect failure**

Run: `npx vitest run src/lib/results.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `src/lib/results.ts`**

```ts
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
```

- [ ] **Step 4: Run tests, expect pass**

Run: `npx vitest run src/lib/results.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): tallyQuestion with bigint-safe percentages"
```

---

## Task 5: `lib/cache.ts` — bigint-safe localStorage (TDD)

**Files:**
- Create: `src/lib/cache.ts`
- Test: `src/lib/cache.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { cacheKey, readCache, writeCache } from './cache';
import type { ProposalInfo } from '../types/proposal';

const sample: ProposalInfo = {
  id: '49',
  startTimestamp: 1700000000n,
  duration: 86400n,
  imageCID: 'Qm123',
  title: 'Sample',
  description: '',
  questions: [{ title: 'Q', variants: ['Y', 'N'] }],
  rankingBased: false,
  votingResults: [[10n, 5n]],
};

describe('cacheKey', () => {
  it('is order-independent (sorts ids numerically)', () => {
    expect(cacheKey(['49', '25', '48'])).toBe(cacheKey(['25', '48', '49']));
  });
  it('matches a stable format', () => {
    expect(cacheKey(['49', '48'])).toBe('proposals:v1:48,49');
  });
});

describe('cache read/write', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips bigints', () => {
    writeCache(['49'], [sample]);
    const back = readCache(['49']);
    expect(back).not.toBeNull();
    expect(back![0].startTimestamp).toBe(1700000000n);
    expect(back![0].votingResults[0][0]).toBe(10n);
  });

  it('returns null when no entry exists', () => {
    expect(readCache(['49'])).toBeNull();
  });

  it('returns null when entry is older than TTL', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    writeCache(['49'], [sample]);
    vi.setSystemTime(new Date('2026-01-01T00:11:00Z')); // 11 min later
    expect(readCache(['49'])).toBeNull();
    vi.useRealTimers();
  });

  it('survives malformed entries by returning null', () => {
    localStorage.setItem(cacheKey(['49']), '{not json');
    expect(readCache(['49'])).toBeNull();
  });
});
```

- [ ] **Step 2: Run test, expect failure**

Run: `npx vitest run src/lib/cache.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `src/lib/cache.ts`**

```ts
import type { ProposalInfo } from '../types/proposal';
import { CACHE_TTL_MS } from '../config';

const BIGINT_TAG = '__bigint';

interface CacheEntry {
  ts: number;
  payload: unknown;
}

export function cacheKey(ids: readonly string[]): string {
  const sorted = [...ids].sort((a, b) => Number(a) - Number(b)).join(',');
  return `proposals:v1:${sorted}`;
}

function replacer(_k: string, v: unknown): unknown {
  if (typeof v === 'bigint') return { [BIGINT_TAG]: v.toString() };
  return v;
}

function reviver(_k: string, v: unknown): unknown {
  if (
    v !== null &&
    typeof v === 'object' &&
    BIGINT_TAG in (v as Record<string, unknown>)
  ) {
    return BigInt((v as Record<string, string>)[BIGINT_TAG]);
  }
  return v;
}

export function writeCache(
  ids: readonly string[],
  proposals: readonly ProposalInfo[],
): void {
  try {
    const entry: CacheEntry = { ts: Date.now(), payload: proposals };
    localStorage.setItem(cacheKey(ids), JSON.stringify(entry, replacer));
  } catch {
    // localStorage may be unavailable (private mode, quota, etc.) — safe no-op.
  }
}

export function readCache(ids: readonly string[]): ProposalInfo[] | null {
  try {
    const raw = localStorage.getItem(cacheKey(ids));
    if (!raw) return null;
    const entry = JSON.parse(raw, reviver) as CacheEntry;
    if (Date.now() - entry.ts > CACHE_TTL_MS) return null;
    return entry.payload as ProposalInfo[];
  } catch {
    return null;
  }
}
```

- [ ] **Step 4: Run tests, expect pass**

Run: `npx vitest run src/lib/cache.test.ts`
Expected: PASS (6 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): localStorage cache with bigint reviver and TTL"
```

---

## Task 6: `lib/hashIds.ts` — parse `#ids=` hash override (TDD)

**Files:**
- Create: `src/lib/hashIds.ts`
- Test: `src/lib/hashIds.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { describe, it, expect, vi } from 'vitest';
import { parseHashIds } from './hashIds';

const DEFAULT = ['49', '48', '47', '25'];

describe('parseHashIds', () => {
  it('returns defaults when hash is empty', () => {
    expect(parseHashIds('', DEFAULT)).toEqual(DEFAULT);
  });
  it('returns defaults when hash lacks ids=', () => {
    expect(parseHashIds('#foo=bar', DEFAULT)).toEqual(DEFAULT);
  });
  it('parses a comma-separated list', () => {
    expect(parseHashIds('#ids=50,49', DEFAULT)).toEqual(['50', '49']);
  });
  it('tolerates surrounding whitespace inside the list', () => {
    expect(parseHashIds('#ids=50, 49 ,48', DEFAULT)).toEqual(['50', '49', '48']);
  });
  it('falls back when any token is non-numeric', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(parseHashIds('#ids=50,abc,48', DEFAULT)).toEqual(DEFAULT);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
  it('falls back on empty value', () => {
    expect(parseHashIds('#ids=', DEFAULT)).toEqual(DEFAULT);
  });
  it('deduplicates while preserving first-occurrence order', () => {
    expect(parseHashIds('#ids=49,48,49', DEFAULT)).toEqual(['49', '48']);
  });
});
```

- [ ] **Step 2: Run test, expect failure**

Run: `npx vitest run src/lib/hashIds.test.ts`

- [ ] **Step 3: Implement `src/lib/hashIds.ts`**

```ts
export function parseHashIds(
  hash: string,
  fallback: readonly string[],
): string[] {
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(cleaned);
  const raw = params.get('ids');
  if (raw === null || raw.trim() === '') return [...fallback];
  const tokens = raw.split(',').map((t) => t.trim());
  if (tokens.some((t) => !/^\d+$/.test(t))) {
    console.warn(`[hashIds] Malformed #ids=${raw}; falling back to default.`);
    return [...fallback];
  }
  return Array.from(new Set(tokens));
}
```

- [ ] **Step 4: Run tests, expect pass**

Run: `npx vitest run src/lib/hashIds.test.ts`
Expected: PASS (7 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): parseHashIds with dedupe and malformed-fallback"
```

---

## Task 7: `lib/rarimo.ts` — RPC + IPFS read (no chain test in CI)

**Files:**
- Create: `src/lib/rarimo.ts`

We don't unit-test this in CI: it talks to the real RPC and IPFS gateway. We
manually smoke-test from the dev console at the end.

- [ ] **Step 1: Implement `src/lib/rarimo.ts`**

```ts
import { Contract, JsonRpcProvider } from 'ethers';
import ProposalsStateAbi from '../abi/ProposalsState.json';
import { IPFS_GATEWAY, PROPOSALS_STATE_ADDRESS, RPC_URL } from '../config';
import type {
  IpfsProposalMetadata,
  ProposalInfo,
  ProposalQuestion,
} from '../types/proposal';

let cachedProvider: JsonRpcProvider | null = null;
function getProvider(): JsonRpcProvider {
  if (!cachedProvider) cachedProvider = new JsonRpcProvider(RPC_URL);
  return cachedProvider;
}

function getContract(): Contract {
  return new Contract(PROPOSALS_STATE_ADDRESS, ProposalsStateAbi, getProvider());
}

async function fetchIpfsMetadata(cid: string): Promise<IpfsProposalMetadata> {
  const resp = await fetch(IPFS_GATEWAY + cid, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!resp.ok) {
    throw new Error(`IPFS ${resp.status} for ${cid}`);
  }
  return (await resp.json()) as IpfsProposalMetadata;
}

export async function getProposalInfo(id: string): Promise<ProposalInfo> {
  const contract = getContract();
  // Returns a tuple shaped per src/abi/ProposalsState.json.
  // info[0]=proposalSMT, info[1]=status, info[2]=config{0=start,1=duration,2=multichoice,3=acceptedOptions,4=description(=ipfsCid),5=votingWhitelist,6=votingWhitelistData}, info[3]=votingResults
  const info = (await contract.getProposalInfo(id)) as unknown as [
    string,
    bigint,
    [bigint, bigint, bigint, bigint[], string, string[], string[]],
    bigint[][],
  ];

  const config = info[2];
  const ipfsCid = config[4];
  const votingResults = (info[3] ?? []).map((row) => Array.from(row));

  const metadata = await fetchIpfsMetadata(ipfsCid);

  const questions: ProposalQuestion[] = (metadata.acceptedOptions ?? []).map(
    (q) => ({
      title: q.title ?? '',
      description: q.description,
      variants: q.variants ?? [],
    }),
  );

  return {
    id,
    startTimestamp: config[0],
    duration: config[1],
    imageCID: metadata.imageCid ?? '',
    title: metadata.title ?? `Proposal #${id}`,
    description: metadata.description ?? '',
    questions,
    rankingBased: metadata.rankingBased ?? false,
    votingResults,
  };
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: clean build.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(lib): rarimo.getProposalInfo (RPC + IPFS)"
```

---

## Task 8: i18n setup with FR + EN strings

**Files:**
- Create: `src/i18n/index.ts`
- Create: `src/i18n/fr.json`
- Create: `src/i18n/en.json`

- [ ] **Step 1: Create `src/i18n/fr.json`**

```json
{
  "app": {
    "title": "Référendum Citoyen",
    "tagline": "Résultats des scrutins Rarimo"
  },
  "sections": {
    "current": "Scrutins en cours",
    "upcoming": "Scrutins à venir",
    "past": "Scrutins terminés",
    "unsorted": "Chargement"
  },
  "card": {
    "starts": "Début",
    "ends": "Fin",
    "votingNotStarted": "Le vote n'a pas encore commencé.",
    "noResults": "—",
    "totalVotes": "{{count}} votes",
    "winner": "Gagnant"
  },
  "status": {
    "upcoming": "À venir",
    "current": "En cours",
    "past": "Terminé"
  },
  "actions": {
    "refresh": "Rafraîchir",
    "retry": "Réessayer",
    "toggleTheme": "Basculer le thème",
    "toggleLanguage": "Switch to English",
    "downloadApk": "Télécharger l'APK",
    "iosComingSoon": "Bientôt sur l'App Store",
    "androidComingSoon": "Bientôt sur Google Play"
  },
  "download": {
    "title": "Télécharger l'application",
    "intro": "Pour voter, installez l'application Référendum Citoyen sur votre téléphone."
  },
  "errors": {
    "loadAll": "Impossible de charger les scrutins. Vérifiez votre connexion et réessayez.",
    "loadSome": "{{count}} scrutin(s) n'ont pas pu être chargés.",
    "cardLoad": "Chargement impossible.",
    "stale": "Données mises en cache — dernière mise à jour : {{when}}"
  },
  "image": {
    "missing": "Image indisponible"
  }
}
```

- [ ] **Step 2: Create `src/i18n/en.json`**

```json
{
  "app": {
    "title": "Citizen Referendum",
    "tagline": "Rarimo vote results"
  },
  "sections": {
    "current": "Current votes",
    "upcoming": "Upcoming votes",
    "past": "Past votes",
    "unsorted": "Loading"
  },
  "card": {
    "starts": "Starts",
    "ends": "Ends",
    "votingNotStarted": "Voting has not started yet.",
    "noResults": "—",
    "totalVotes": "{{count}} votes",
    "winner": "Winner"
  },
  "status": {
    "upcoming": "Upcoming",
    "current": "Open",
    "past": "Closed"
  },
  "actions": {
    "refresh": "Refresh",
    "retry": "Retry",
    "toggleTheme": "Toggle theme",
    "toggleLanguage": "Passer en français",
    "downloadApk": "Download APK",
    "iosComingSoon": "Coming soon on the App Store",
    "androidComingSoon": "Coming soon on Google Play"
  },
  "download": {
    "title": "Download the app",
    "intro": "To cast a vote, install the Citizen Referendum app on your phone."
  },
  "errors": {
    "loadAll": "Couldn't load any proposals. Check your connection and retry.",
    "loadSome": "{{count}} proposal(s) failed to load.",
    "cardLoad": "Failed to load.",
    "stale": "Cached data — last updated: {{when}}"
  },
  "image": {
    "missing": "Image unavailable"
  }
}
```

- [ ] **Step 3: Create `src/i18n/index.ts`**

```ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import fr from './fr.json';

export const SUPPORTED_LOCALES = ['fr', 'en'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'fr';

const STORAGE_KEY = 'lang';

function loadInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'fr' || stored === 'en') return stored;
  } catch {
    // ignore
  }
  return DEFAULT_LOCALE;
}

i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    en: { translation: en },
  },
  lng: loadInitialLocale(),
  fallbackLng: DEFAULT_LOCALE,
  interpolation: { escapeValue: false },
});

export default i18n;
```

- [ ] **Step 4: Verify build**

Run: `npm run build`
Expected: clean build.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(i18n): fr + en bundles and react-i18next init"
```

---

## Task 9: `hooks/useTheme.ts` — light/dark toggle

**Files:**
- Create: `src/hooks/useTheme.ts`
- Test: `src/hooks/useTheme.test.tsx`

- [ ] **Step 1: Write failing tests**

```tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme';

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to light', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('toggles to dark and persists', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggle());
    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('restores from localStorage', () => {
    localStorage.setItem('theme', 'dark');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');
  });
});
```

- [ ] **Step 2: Run, expect failure**

Run: `npx vitest run src/hooks/useTheme.test.tsx`

- [ ] **Step 3: Implement `src/hooks/useTheme.ts`**

```ts
import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const STORAGE_KEY = 'theme';

function loadInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore
  }
  return 'light';
}

export function useTheme(): { theme: Theme; toggle: () => void } {
  const [theme, setTheme] = useState<Theme>(() => loadInitialTheme());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }, []);

  return { theme, toggle };
}
```

- [ ] **Step 4: Run tests, expect pass**

Run: `npx vitest run src/hooks/useTheme.test.tsx`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(hooks): useTheme with localStorage persistence"
```

---

## Task 10: `hooks/useLocale.ts` — FR/EN toggle

**Files:**
- Create: `src/hooks/useLocale.ts`
- Test: `src/hooks/useLocale.test.tsx`

- [ ] **Step 1: Write failing tests**

```tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocale } from './useLocale';
import '../i18n';

describe('useLocale', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('toggles between fr and en and persists', () => {
    const { result } = renderHook(() => useLocale());
    expect(['fr', 'en']).toContain(result.current.locale);
    act(() => result.current.toggle());
    expect(localStorage.getItem('lang')).toBe(result.current.locale);
  });

  it('reflects in the <html lang> attribute', () => {
    const { result } = renderHook(() => useLocale());
    act(() => result.current.toggle());
    expect(document.documentElement.getAttribute('lang')).toBe(result.current.locale);
  });
});
```

- [ ] **Step 2: Run, expect failure**

Run: `npx vitest run src/hooks/useLocale.test.tsx`

- [ ] **Step 3: Implement `src/hooks/useLocale.ts`**

```ts
import { useCallback, useEffect, useState } from 'react';
import i18n, { type Locale, SUPPORTED_LOCALES } from '../i18n';

const STORAGE_KEY = 'lang';

export function useLocale(): { locale: Locale; toggle: () => void; setLocale: (l: Locale) => void } {
  const [locale, setLocaleState] = useState<Locale>(
    () => (i18n.language as Locale),
  );

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
    i18n.changeLanguage(locale);
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore
    }
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    if (SUPPORTED_LOCALES.includes(l)) setLocaleState(l);
  }, []);

  const toggle = useCallback(() => {
    setLocaleState((l) => (l === 'fr' ? 'en' : 'fr'));
  }, []);

  return { locale, toggle, setLocale };
}
```

- [ ] **Step 4: Run tests, expect pass**

Run: `npx vitest run src/hooks/useLocale.test.tsx`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(hooks): useLocale that drives i18next + html lang"
```

---

## Task 11: `hooks/useProposals.ts` — state machine, polling, visibility (TDD)

**Files:**
- Create: `src/hooks/useProposals.ts`
- Test: `src/hooks/useProposals.test.tsx`

- [ ] **Step 1: Write failing tests with mocked `getProposalInfo`**

```tsx
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useProposals } from './useProposals';
import * as rarimo from '../lib/rarimo';
import type { ProposalInfo } from '../types/proposal';

function mkProposal(id: string, overrides: Partial<ProposalInfo> = {}): ProposalInfo {
  return {
    id,
    startTimestamp: 1700000000n,
    duration: 86400n,
    imageCID: '',
    title: `Proposal ${id}`,
    description: '',
    questions: [],
    rankingBased: false,
    votingResults: [],
    ...overrides,
  };
}

describe('useProposals', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('starts every id in loading state and resolves them to ready', async () => {
    const spy = vi
      .spyOn(rarimo, 'getProposalInfo')
      .mockImplementation(async (id) => mkProposal(id));

    const { result } = renderHook(() => useProposals(['49', '48']));

    expect(result.current.byId.get('49')?.status).toBe('loading');
    expect(result.current.byId.get('48')?.status).toBe('loading');

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    await waitFor(() => {
      expect(result.current.byId.get('49')?.status).toBe('ready');
      expect(result.current.byId.get('48')?.status).toBe('ready');
    });
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('sets initial fetch failure to error state', async () => {
    vi.spyOn(rarimo, 'getProposalInfo').mockRejectedValue(new Error('boom'));
    const { result } = renderHook(() => useProposals(['49']));
    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });
    await waitFor(() => {
      expect(result.current.byId.get('49')?.status).toBe('error');
    });
  });

  it('preserves ready data when a background refresh fails', async () => {
    let call = 0;
    vi.spyOn(rarimo, 'getProposalInfo').mockImplementation(async (id) => {
      call++;
      if (call === 1) return mkProposal(id, { title: 'v1' });
      throw new Error('background-fail');
    });

    const { result } = renderHook(() => useProposals(['49']));
    await act(async () => { await vi.runOnlyPendingTimersAsync(); });
    await waitFor(() => {
      expect(result.current.byId.get('49')?.status).toBe('ready');
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });

    const state = result.current.byId.get('49');
    expect(state?.status).toBe('ready');
    if (state?.status === 'ready') {
      expect(state.data.title).toBe('v1');
      expect(state.refreshing).toBe(false);
    }
  });

  it('skips polling while the page is hidden', async () => {
    const spy = vi
      .spyOn(rarimo, 'getProposalInfo')
      .mockResolvedValue(mkProposal('49'));

    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => true,
    });

    renderHook(() => useProposals(['49']));
    await act(async () => { await vi.runOnlyPendingTimersAsync(); });
    spy.mockClear();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });

    expect(spy).not.toHaveBeenCalled();

    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => false,
    });
  });

  it('manual refresh triggers immediate fetch', async () => {
    const spy = vi
      .spyOn(rarimo, 'getProposalInfo')
      .mockResolvedValue(mkProposal('49'));
    const { result } = renderHook(() => useProposals(['49']));
    await act(async () => { await vi.runOnlyPendingTimersAsync(); });
    spy.mockClear();

    await act(async () => {
      result.current.refresh();
      await vi.runOnlyPendingTimersAsync();
    });

    expect(spy).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run, expect failure**

Run: `npx vitest run src/hooks/useProposals.test.tsx`

- [ ] **Step 3: Implement `src/hooks/useProposals.ts`**

```ts
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { POLL_INTERVAL_MS } from '../config';
import { readCache, writeCache } from '../lib/cache';
import { getProposalInfo } from '../lib/rarimo';
import type { ProposalInfo, ProposalState } from '../types/proposal';

export interface UseProposalsResult {
  byId: Map<string, ProposalState>;
  refresh: () => void;
  anyLoading: boolean;
}

export function useProposals(ids: readonly string[]): UseProposalsResult {
  const stableIds = useMemo(() => [...ids], [ids.join(',')]);

  const [byId, setById] = useState<Map<string, ProposalState>>(() => {
    const initial = new Map<string, ProposalState>();
    const cached = readCache(stableIds);
    const cachedMap = new Map<string, ProposalInfo>(
      cached?.map((p) => [p.id, p]) ?? [],
    );
    for (const id of stableIds) {
      const c = cachedMap.get(id);
      if (c) {
        initial.set(id, {
          status: 'ready',
          data: c,
          refreshing: true,
          lastFetchedAt: 0,
        });
      } else {
        initial.set(id, { status: 'loading' });
      }
    }
    return initial;
  });

  const inFlightRef = useRef(false);

  const fetchAll = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    setById((prev) => {
      const next = new Map(prev);
      for (const [id, state] of next) {
        if (state.status === 'ready') {
          next.set(id, { ...state, refreshing: true });
        }
      }
      return next;
    });

    const settled = await Promise.allSettled(
      stableIds.map((id) => getProposalInfo(id).then((data) => ({ id, data }))),
    );

    setById((prev) => {
      const next = new Map(prev);
      const succeeded: ProposalInfo[] = [];
      settled.forEach((r, i) => {
        const id = stableIds[i];
        const prevState = next.get(id);
        if (r.status === 'fulfilled') {
          succeeded.push(r.value.data);
          next.set(id, {
            status: 'ready',
            data: r.value.data,
            refreshing: false,
            lastFetchedAt: Date.now(),
          });
        } else {
          if (prevState && prevState.status === 'ready') {
            // Background failure: preserve data, clear refreshing.
            next.set(id, { ...prevState, refreshing: false });
            console.warn(`[useProposals] Background refresh failed for ${id}:`, r.reason);
          } else {
            next.set(id, {
              status: 'error',
              error: (r.reason as Error)?.message ?? 'unknown',
              retrying: false,
            });
          }
        }
      });
      if (succeeded.length > 0) writeCache(stableIds, succeeded);
      return next;
    });

    inFlightRef.current = false;
  }, [stableIds]);

  // Initial fetch + visibility-aware polling
  useEffect(() => {
    void fetchAll();
    const tick = () => {
      if (document.hidden) return;
      void fetchAll();
    };
    const interval = window.setInterval(tick, POLL_INTERVAL_MS);
    const onVisible = () => {
      if (!document.hidden) void fetchAll();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [fetchAll]);

  const refresh = useCallback(() => {
    void fetchAll();
  }, [fetchAll]);

  const anyLoading = useMemo(() => {
    for (const state of byId.values()) {
      if (state.status === 'loading') return true;
      if (state.status === 'ready' && state.refreshing) return true;
    }
    return false;
  }, [byId]);

  return { byId, refresh, anyLoading };
}
```

- [ ] **Step 4: Run tests, expect pass**

Run: `npx vitest run src/hooks/useProposals.test.tsx`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(hooks): useProposals with polling, cache seeding, visibility pause"
```

---

## Task 12: Base styles + theme variables

**Files:**
- Create: `src/styles/theme.css`
- Create: `src/styles/app.css`

- [ ] **Step 1: Create `src/styles/theme.css`**

```css
:root,
:root[data-theme='light'] {
  --bg: #ffffff;
  --bg-elev: #f4f5f7;
  --bg-card: #ffffff;
  --fg: #14171a;
  --fg-muted: #5b6470;
  --border: #e5e7eb;
  --accent: #2563eb;
  --accent-fg: #ffffff;
  --upcoming: #b45309;
  --current: #047857;
  --past: #6b7280;
  --error-bg: #fef2f2;
  --error-fg: #991b1b;
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.04);
  --radius: 12px;
}

:root[data-theme='dark'] {
  --bg: #0c0f14;
  --bg-elev: #11161f;
  --bg-card: #151c27;
  --fg: #e6e9ee;
  --fg-muted: #9aa3b2;
  --border: #1f2733;
  --accent: #60a5fa;
  --accent-fg: #0c0f14;
  --upcoming: #f59e0b;
  --current: #34d399;
  --past: #9ca3af;
  --error-bg: #2a1212;
  --error-fg: #fca5a5;
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.25), 0 8px 24px rgba(0, 0, 0, 0.35);
  --radius: 12px;
}
```

- [ ] **Step 2: Create `src/styles/app.css`**

```css
*, *::before, *::after { box-sizing: border-box; }

html, body, #root { height: 100%; }

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
    Ubuntu, sans-serif;
  font-size: 16px;
  line-height: 1.5;
  color: var(--fg);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
  transition: background-color 120ms ease, color 120ms ease;
}

a { color: var(--accent); }

main.app {
  max-width: 960px;
  margin: 0 auto;
  padding: 1rem;
}

@media (min-width: 720px) {
  main.app { padding: 2rem; }
}

h1, h2, h3 { line-height: 1.2; margin: 0 0 0.75rem; }
h1 { font-size: clamp(1.5rem, 4vw, 2rem); }
h2 { font-size: clamp(1.2rem, 3vw, 1.5rem); }
h3 { font-size: 1.125rem; }

.section { margin-bottom: 2.5rem; }
.section h2 { border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; }

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg-card);
  color: var(--fg);
  cursor: pointer;
  padding: 0;
}
.icon-btn:hover { background: var(--bg-elev); }
.icon-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.icon-btn[disabled] { opacity: 0.5; cursor: not-allowed; }
.icon-btn svg { width: 22px; height: 22px; }

.icon-btn--pulsing svg { animation: spin 1.2s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.spinner {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  animation: spin 0.9s linear infinite;
}

.header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 0 1.5rem;
}
.header__titles { flex: 1; min-width: 0; }
.header__titles h1 { margin: 0; overflow-wrap: anywhere; }
.header__titles p { margin: 0; color: var(--fg-muted); }
.header__actions { display: flex; gap: 0.5rem; flex-wrap: nowrap; }

.lang-badge {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.proposal-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1rem;
  margin-bottom: 1rem;
  box-shadow: var(--shadow);
  position: relative;
}
.proposal-card__corner-spinner {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
}
.proposal-card__body { display: grid; gap: 1rem; }

@media (min-width: 720px) {
  .proposal-card__body--with-image {
    grid-template-columns: 240px 1fr;
    align-items: start;
  }
}

.proposal-image {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: var(--bg-elev);
  border-radius: var(--radius);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.proposal-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.proposal-image__placeholder {
  color: var(--fg-muted);
  font-size: 0.875rem;
  text-align: center;
  padding: 1rem;
}

.proposal-title { font-size: 1.25rem; margin: 0 0 0.25rem; overflow-wrap: anywhere; }
.proposal-dates { color: var(--fg-muted); font-size: 0.875rem; margin: 0 0 1rem; }
.proposal-description {
  color: var(--fg-muted);
  margin-bottom: 1rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid var(--border);
}
.status-pill svg { width: 14px; height: 14px; }
.status-pill--upcoming { color: var(--upcoming); }
.status-pill--current  { color: var(--current); }
.status-pill--past     { color: var(--past); }

.question { margin: 1.25rem 0; }
.question__title { font-weight: 600; margin: 0 0 0.5rem; }
.option { display: grid; grid-template-columns: 1fr auto; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem; }
.option__label { display: flex; align-items: center; gap: 0.35rem; overflow-wrap: anywhere; }
.option__bar {
  grid-column: 1 / -1;
  height: 8px;
  background: var(--bg-elev);
  border-radius: 999px;
  overflow: hidden;
}
.option__bar-fill {
  height: 100%;
  background: var(--accent);
  border-radius: inherit;
  transition: width 240ms ease;
}
.option__count { color: var(--fg-muted); font-size: 0.875rem; }
.option--winner .option__bar-fill { background: var(--current); }
.option--winner .option__label { color: var(--current); font-weight: 600; }

.skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-elev) 0%,
    var(--border) 50%,
    var(--bg-elev) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.4s linear infinite;
  border-radius: 6px;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.skeleton--img { aspect-ratio: 16 / 9; border-radius: var(--radius); }
.skeleton--line { height: 1em; }
.skeleton--line + .skeleton--line { margin-top: 0.5rem; }

.error-banner {
  background: var(--error-bg);
  color: var(--error-fg);
  padding: 0.75rem 1rem;
  border-radius: var(--radius);
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.download {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.25rem;
  box-shadow: var(--shadow);
}
.download__row {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1rem;
}
@media (min-width: 540px) {
  .download__row { flex-direction: row; align-items: center; }
}
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--accent);
  color: var(--accent-fg);
  border: none;
  border-radius: var(--radius);
  padding: 0.75rem 1.25rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
}
.btn-primary:hover { filter: brightness(0.95); }

.tooltip-wrap { position: relative; }
.tooltip-wrap [role='tooltip'] {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
  background: var(--fg);
  color: var(--bg);
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 120ms;
}
.tooltip-wrap:hover [role='tooltip'],
.tooltip-wrap:focus-within [role='tooltip'] {
  opacity: 1;
}
```

- [ ] **Step 2 (verify build):** `npm run build` — expect clean.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "style: theme variables and base CSS"
```

---

## Task 13: Inline icon components

**Files:**
- Create: `src/icons/index.tsx`

- [ ] **Step 1: Create `src/icons/index.tsx`** (Lucide-style 24x24 strokes; small set covering everything the spec needs)

```tsx
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base: IconProps = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export const SunIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

export const MoonIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
  </svg>
);

export const RefreshIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M21 12a9 9 0 1 1-3-6.7" />
    <path d="M21 3v6h-6" />
  </svg>
);

export const DownloadIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="M7 10l5 5 5-5" />
    <path d="M12 15V3" />
  </svg>
);

export const AppleIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M16.5 13.5c0-3 2.5-4 2.5-4-1.5-2-3.5-2-4.5-2-2 0-3.5 1.2-4.5 1.2-1 0-2.5-1.2-4-1.2-2 0-4 1.5-5 4-2 4.5 1 11 3 13.5 1 1.2 2 2.5 3.5 2.5 1.5 0 2-1 4-1s2.5 1 4 1c1.5 0 2.5-1.3 3.5-2.5 1.5-1.7 2-3.5 2-3.5s-3-1.2-3-4z" />
    <path d="M12 5c.5-2 2-3 3-3 0 2-1 4-3 3z" />
  </svg>
);

export const AndroidIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M5 11a7 7 0 0 1 14 0" />
    <path d="M5 11v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    <path d="M8 6L7 4M16 6l1-2" />
    <circle cx="9" cy="9" r="0.5" fill="currentColor" />
    <circle cx="15" cy="9" r="0.5" fill="currentColor" />
  </svg>
);

export const ClockIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const PlayIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
);

export const CheckIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export const AlertIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);

export const ImageOffIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 3l18 18" />
  </svg>
);
```

- [ ] **Step 2: Verify build**

Run: `npm run build`

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(icons): inline SVG icon components"
```

---

## Task 14: `IconButton` and `Spinner`

**Files:**
- Create: `src/components/Spinner.tsx`
- Create: `src/components/IconButton.tsx`

- [ ] **Step 1: Create `src/components/Spinner.tsx`**

```tsx
export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <span
      className="spinner"
      role="status"
      aria-hidden="true"
      style={{ width: size, height: size }}
    />
  );
}
```

- [ ] **Step 2: Create `src/components/IconButton.tsx`**

```tsx
import type { ReactNode, ButtonHTMLAttributes } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;       // becomes aria-label and tooltip text
  pulsing?: boolean;   // adds the spinning animation (used for refresh)
  children: ReactNode; // the SVG icon
}

export function IconButton({
  label,
  pulsing,
  children,
  className,
  ...rest
}: IconButtonProps) {
  const cls = [
    'icon-btn',
    pulsing ? 'icon-btn--pulsing' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <span className="tooltip-wrap">
      <button
        type="button"
        aria-label={label}
        title={label}
        className={cls}
        {...rest}
      >
        {children}
      </button>
      <span role="tooltip">{label}</span>
    </span>
  );
}
```

- [ ] **Step 3: Verify build**

Run: `npm run build`

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(ui): Spinner + accessible IconButton with tooltip"
```

---

## Task 15: `ImageWithSpinner`

**Files:**
- Create: `src/components/ImageWithSpinner.tsx`

- [ ] **Step 1: Create `src/components/ImageWithSpinner.tsx`**

```tsx
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner } from './Spinner';
import { ImageOffIcon } from '../icons';

interface Props {
  src: string;
  alt: string;
}

export function ImageWithSpinner({ src, alt }: Props) {
  const { t } = useTranslation();
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');

  return (
    <div className="proposal-image">
      {state === 'loading' && (
        <div className="proposal-image__placeholder">
          <Spinner />
        </div>
      )}
      {state === 'error' && (
        <div className="proposal-image__placeholder">
          <ImageOffIcon />
          <div>{t('image.missing')}</div>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setState('loaded')}
        onError={() => setState('error')}
        style={{ display: state === 'loaded' ? 'block' : 'none' }}
      />
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(ui): ImageWithSpinner with loading + error states"
```

---

## Task 16: `ProposalSkeleton`

**Files:**
- Create: `src/components/ProposalSkeleton.tsx`

- [ ] **Step 1: Create `src/components/ProposalSkeleton.tsx`**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): ProposalSkeleton"
```

---

## Task 17: `ResultsBars`

**Files:**
- Create: `src/components/ResultsBars.tsx`

- [ ] **Step 1: Create `src/components/ResultsBars.tsx`**

```tsx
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
            <h3 className="question__title">{q.title}</h3>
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
            <h3 className="question__title">{q.title}</h3>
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
```

- [ ] **Step 2: Verify build**

Run: `npm run build`

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(ui): ResultsBars with winner highlight + ranking"
```

---

## Task 18: `ProposalCard`

**Files:**
- Create: `src/components/ProposalCard.tsx`

- [ ] **Step 1: Create `src/components/ProposalCard.tsx`**

```tsx
import { useTranslation } from 'react-i18next';
import { IPFS_GATEWAY } from '../config';
import { classifyStatus, nowSeconds } from '../lib/status';
import { ImageWithSpinner } from './ImageWithSpinner';
import { ResultsBars } from './ResultsBars';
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
          <h2 className="proposal-title">{data.title}</h2>
          <p className="proposal-dates">
            {t('card.starts')}: {dateFmt.format(new Date(startMs))} · {t('card.ends')}:{' '}
            {dateFmt.format(new Date(endMs))}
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
```

- [ ] **Step 2: Verify build**

Run: `npm run build`

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(ui): ProposalCard with status pill, dates, results"
```

---

## Task 19: `ProposalSection`

**Files:**
- Create: `src/components/ProposalSection.tsx`

- [ ] **Step 1: Create `src/components/ProposalSection.tsx`**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): ProposalSection wrapper that hides empty buckets"
```

---

## Task 20: `ErrorBanner`

**Files:**
- Create: `src/components/ErrorBanner.tsx`

- [ ] **Step 1: Create `src/components/ErrorBanner.tsx`**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): ErrorBanner with retry icon"
```

---

## Task 21: `DownloadSection`

**Files:**
- Create: `src/components/DownloadSection.tsx`

- [ ] **Step 1: Create `src/components/DownloadSection.tsx`**

```tsx
import { useTranslation } from 'react-i18next';
import { APK_URL } from '../config';
import { AndroidIcon, AppleIcon, DownloadIcon } from '../icons';
import { IconButton } from './IconButton';

export function DownloadSection() {
  const { t } = useTranslation();
  return (
    <section className="section">
      <h2>{t('download.title')}</h2>
      <div className="download">
        <p style={{ margin: 0 }}>{t('download.intro')}</p>
        <div className="download__row">
          <a className="btn-primary" href={APK_URL} rel="noreferrer">
            <DownloadIcon /> {t('actions.downloadApk')}
          </a>
          <IconButton label={t('actions.iosComingSoon')} disabled>
            <AppleIcon />
          </IconButton>
          <IconButton label={t('actions.androidComingSoon')} disabled>
            <AndroidIcon />
          </IconButton>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): DownloadSection with APK CTA and store placeholders"
```

---

## Task 22: `Header`

**Files:**
- Create: `src/components/Header.tsx`

- [ ] **Step 1: Create `src/components/Header.tsx`**

```tsx
import { useTranslation } from 'react-i18next';
import { useTheme } from '../hooks/useTheme';
import { useLocale } from '../hooks/useLocale';
import { IconButton } from './IconButton';
import { MoonIcon, RefreshIcon, SunIcon } from '../icons';

interface Props {
  onRefresh: () => void;
  refreshing: boolean;
}

export function Header({ onRefresh, refreshing }: Props) {
  const { t } = useTranslation();
  const { theme, toggle: toggleTheme } = useTheme();
  const { locale, toggle: toggleLocale } = useLocale();
  const otherLang = locale === 'fr' ? 'EN' : 'FR';

  return (
    <header className="header">
      <div className="header__titles">
        <h1>{t('app.title')}</h1>
        <p>{t('app.tagline')}</p>
      </div>
      <div className="header__actions">
        <IconButton
          label={t('actions.refresh')}
          onClick={onRefresh}
          pulsing={refreshing}
        >
          <RefreshIcon />
        </IconButton>
        <IconButton label={t('actions.toggleLanguage')} onClick={toggleLocale}>
          <span className="lang-badge">{otherLang}</span>
        </IconButton>
        <IconButton label={t('actions.toggleTheme')} onClick={toggleTheme}>
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </IconButton>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): Header with refresh/lang/theme icon buttons"
```

---

## Task 23: `App` composition

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

- [ ] **Step 1: Replace `src/App.tsx`**

```tsx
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
    </main>
  );
}
```

- [ ] **Step 2: Update `src/main.tsx`** to import styles + i18n

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './i18n';
import './styles/theme.css';
import './styles/app.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 3: Run dev server and smoke-test**

Run: `npm run dev`

Open the printed URL. Verify:
- Page renders in French by default, light theme by default.
- Header icon buttons: refresh pulses while loading, lang flips to English, theme flips to dark.
- After a few seconds, at least proposal #49 renders with image, title, dates, status pill, and results bars (others may fall back to error if their IDs no longer exist on-chain — that's fine for the smoke test, the error card should appear).
- Resize the window: at < 720 px the card image stacks above text; at ≥ 720 px image goes left, text right.

If the smoke test passes, ctrl-c the dev server.

- [ ] **Step 4: Run full test suite**

Run: `npm test`
Expected: all suites pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: wire App, sections, error banners, and global styles"
```

---

## Task 24: GitHub Actions deploy workflow

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1: Create `.github/workflows/deploy.yml`**

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "ci: deploy to GitHub Pages on push to main"
```

---

## Task 25: README + final verification

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create `README.md`**

````markdown
# Referendum Citoyen — Web

Static site that lists curated Rarimo Mainnet proposals — current, upcoming,
and past — with results, an APK download section, dark/light + FR/EN
toggles, and a 20 s background refresh.

The chain reads use `ProposalsState.getProposalInfo(id)` on the Rarimo L2
(RPC `https://l2.rarimo.com`); per-proposal metadata comes from the public
IPFS gateway at `https://ipfs.rarimo.com/ipfs/`. The companion mobile app
lives in `referendum-citoyen-react-native`.

## Develop

```bash
npm install
npm run dev
```

## Test & build

```bash
npm test       # unit tests (vitest)
npm run build  # type-check + production bundle into dist/
```

## Deploy

Pushes to `main` trigger `.github/workflows/deploy.yml`, which publishes
`dist/` to GitHub Pages. The Pages site must be enabled in repository
Settings → Pages with source set to **GitHub Actions**.

## Configure

`src/config.ts` is the only configuration knob:

- `ALLOWED_IDS` — proposal IDs to show. To preview a different set without a
  deploy, open the site with `#ids=50,49` in the URL hash.
- `APK_URL` — link target for the download button. Update when a release is
  cut.

## Spec & plan

- Design: `docs/superpowers/specs/2026-05-24-rarimo-votes-web-design.md`
- Plan: `docs/superpowers/plans/2026-05-24-rarimo-votes-web.md`

## License

GPL-3.0
````

- [ ] **Step 2: Final verification**

Run: `npm test && npm run build`
Expected: tests pass, build succeeds, no warnings about missing types.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "docs: README"
```

---

## Self-Review Checklist (already run)

Spec coverage:
- Allowlist + `#ids=` override → Task 6 + Task 23.
- 20 s background refresh → Task 11.
- Per-item loading indicators → Tasks 14, 15, 16, 18.
- Cache-first paint with 10-min TTL → Tasks 5 + 11.
- Status buckets (current/upcoming/past + Unsorted) → Tasks 3 + 23.
- Results breakdown w/ image + description → Tasks 17 + 18.
- FR/EN toggle (FR default), light/dark (light default), icons over buttons → Tasks 8–10, 13–14, 22.
- Responsive design (mobile-first, 720 px breakpoint) → Task 12 (CSS).
- Download section (APK CTA + iOS/Android placeholders) → Task 21.
- GH Pages deploy → Task 24.
- Error handling (all-fail banner, per-card error, silent background failure) → Tasks 11, 18, 20, 23.

No placeholders. Types consistent across tasks (`ProposalInfo`, `ProposalState`, `ProposalStatus` defined once in Task 2 and referenced by hooks/components). The `parseHashIds`, `classifyStatus`, `tallyQuestion`, `readCache`/`writeCache` signatures match between definition and use.
