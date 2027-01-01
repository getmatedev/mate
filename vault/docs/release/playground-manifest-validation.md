# Playground Manifest Inspector Delivery

## Delivered scope

What: The Manifest inspector shipped in Mate 0.13.0 and the public guide deployed
at [getmate.dev/docs/manifest](https://getmate.dev/docs/manifest), completing #164.

Why: Give the compiler-owned manifest a real interactive consumer with explicit
unknowns, revision-safe updates and a guide backed by runnable examples.

Where: [[features/021-playground-manifest/checklist]], `packages/playground/src`,
and website [#26](https://github.com/getmatedev/website/pull/26).

The maintainer explicitly approved builds/tests, protected merges, publication,
website adoption and production verification. Global build exception 7 records it.

## Package publication

Implementation [#165](https://github.com/getmatedev/mate/pull/165) merged into beta
at `f83979025688d751428d2fbcc045f7a5ce9b7061`; native-beta
[53150530674](https://github.com/getmatedev/mate/actions/runs/53150530674), attempt 1,
published `0.13.0-beta.1` at 2027-01-01T14:21:35Z. The website candidate passed six
example/compiler checks and 16 production-preview browser tests with that public beta.

Promotion [#166](https://github.com/getmatedev/mate/pull/166) merged into main at
`5ff98b19496623fab064c22efe88d9a8d3426e9b`. Normal
[0.13.0](https://github.com/getmatedev/mate/releases/tag/v0.13.0) was published at
2027-01-01T14:38:52Z by native-main
[53152542092](https://github.com/getmatedev/mate/actions/runs/53152542092), attempt 1.
Both release tags match their immutable tested source commits.

| Stage | Evidence | Result |
| --- | --- | --- |
| Implementation PR CI | [53149069703](https://github.com/getmatedev/mate/actions/runs/53149069703) | Passed |
| Beta-push Tests | [53149896727](https://github.com/getmatedev/mate/actions/runs/53149896727) | Passed |
| Main promotion CI | [53150160303](https://github.com/getmatedev/mate/actions/runs/53150160303) | Passed |
| Main-push Tests | [53151849218](https://github.com/getmatedev/mate/actions/runs/53151849218) | Passed |
| Main dispatcher | [53152529640](https://github.com/getmatedev/mate/actions/runs/53152529640) | Passed |
| Exact 0.13.0 public-install matrix | [53153782862](https://github.com/getmatedev/mate/actions/runs/53153782862), attempt 1 | Passed |

All six packages were verified at `latest=0.13.0`, `beta=0.13.0-beta.1`, with exact
internal Mate dependency versions. The isolated registry consumer passed in 36.6s,
covering native/WASM/facade metadata parity, errors/output preservation, browser
dev/production use, props, snippets, shadow modes, starter and HMR behavior.
Signature auditing verified 21 entries, zero invalid/missing entries; all six Mate
attestations match main/source `5ff98b1`, package digests and `53152542092/attempts/1`.

Downloaded matrix reports verify exact-version native checksums/execution and
public create/dev/HMR/build/preview on Darwin ARM64, Linux x64 GNU and Windows x64
MSVC. The canonical starter remains 0.1.1 at
`95d69afd7232b5a94667f1166ba2d36f9d3edc3c`.

Raw evidence: `.release-validation/playground-0.13.0/` and
`.release-validation/ci-53153782862/`. Inspector source tests passed 10 units and
22 browser scenarios, including eight inspector cases and 320/390/768px layouts.
The existing workflow runs all new tests after setup.

## Website and public deployment

Website commits `cabf8e7` and `7a0c363` add the guide and adopt the exact published
0.13.0 package set, changing only the six Mate versions in the lockfile. The guide
and tests share `src/examples/manifest.mjs`; Astro generates its excerpt with the
installed public compiler. Examples open directly in Manifest view.

Website #26 merged at `57748f2d105d4f266fbf82550c12fa9ec26fecb7`; website tag
[v1.5.0](https://github.com/getmatedev/website/releases/tag/v1.5.0) matches that source
and was published at 2027-01-01T14:58:57Z.

- Six example/compiler checks passed with both the public beta and normal packages.
- All 16 production-preview scenarios passed locally; desktop/mobile screenshots
  were inspected and no page-wide overflow was observed.
- PR [CI 53154329270](https://github.com/getmatedev/website/actions/runs/53154329270)
  passed production preview and Docker browser validation.
- Post-main [CI 53155296896](https://github.com/getmatedev/website/actions/runs/53155296896)
  and [Release 53155296845](https://github.com/getmatedev/website/actions/runs/53155296845) passed.
- `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e` passed all 16
  scenarios against the deployed website (12.0s), displaying Mate 0.13.0.

Public checks include guide navigation/source/excerpt, metadata-only startup,
invalid-source clearing and recovery, current JSON copying, live Focus interaction,
and 320/390/768px layouts. Original unrelated website checkout changes were preserved;
implementation used the isolated worktree.

## Decisions and discoveries

- Initial compilation formerly preceded editor creation; an invalid initial source
  prevented editing. The editor now initializes first and receives pending/ready/
  invalid states with revision ownership and one reusable compiler per instance.
- Metadata inspection is independent of preview execution. Entering Manifest after
  a preview does not undo earlier side effects; direct Manifest startup avoids them.
- Invalid edits exposed legacy AST-highlight null targets. Null guards and
  revision-matched cursor highlighting prevent those browser exceptions.
- Clipboard denial selects the exact JSON for manual copying without claiming success.
- CDN-shaped Monaco requests use pinned 0.52.2 assets; CI uses the matching installed
  files. Website production tests use the real public delivery path.
- The test workspace needs an explicit Playground dependency to exercise its built
  package entry point; the initial missing dependency caused a genuine resolution failure.

Related: [[features/021-playground-manifest/checklist]], [[docs/tooling/playground-manifest]], [[docs/language/component-manifest]], [[docs/release/component-manifest-validation]], [[docs/release/stable-publication]].
