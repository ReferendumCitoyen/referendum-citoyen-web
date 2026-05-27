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

[AGPL-3.0-only](LICENSE) — GNU Affero General Public License v3.0.
