# Props Release Adoption

Branch: `feature/props-release-adoption`.
Related delivery: [props #88](https://github.com/getmatedev/mate/issues/88),
[promotion #150](https://github.com/getmatedev/mate/pull/150).

## Approved scope

- Complete exact-version public-install verification for published `0.10.0`.
- Integrate the pending release evidence and update the website/playground to the
  verified version, including local preview and deployed browser validation.
- The maintainer explicitly authorized commits, pushes, PRs and merges after green
  checks on 2026-12-30. Feature work in Mate targets beta before promotion to main;
  website adoption targets its main branch.
- Existing scoped build approval for stable publication/onboarding and props
  delivery covers the required package, preview and test validation.
- Use an isolated website worktree because its existing checkout contains prior
  local changes. Keep release identities and channel separation intact.

## Checklist

- [x] F0. Initialize the approved cross-repository adoption checklist and branches.
  - Created: 2026-12-30T17:40:44Z
  - Commits: `3164d20`.
  - Evidence: Mate starts from beta with the pending evidence edits; the isolated
    website worktree starts from main `19908c7`.
- [x] F1. Finish hosted public-install verification and record release evidence.
  - Created: 2026-12-30T17:40:44Z
  - Commits: `cc097f7`.
  - Tests: retry only the canceled Darwin job in `52757451845`; inspect its exact
    version, native downloads/checksums/execution, starter, dev/HMR and preview report.
  - Preserve the verified Linux/Windows and local consumer/provenance evidence.
  - Verified: after queued retries, fresh full matrix `52808649451` passed all
    targets and source regressions in attempt 1 at the same ba7992d source. All
    downloaded reports identify 0.10.0, executed native archives, and starter 0.1.1.
- [x] F2. Adopt and validate the exact website runtime package set.
  - Created: 2026-12-30T17:40:44Z
  - Commits: website `1046749`, `e02b7eb`.
  - Verified: website #23 passed preview/Docker CI and merged; post-main CI and
    Release passed. Tag v1.2.3 matches main e02b7eb. All six deployed-site browser
    scenarios passed against https://getmate.dev (4.7s), displaying Mate 0.10.0.
  - Tests: inspect all six resolved Mate package versions; run the existing
    production-preview browser suite and the repository's preview/Docker CI.
  - Update exact direct pins, lockfile and runtime documentation; integrate the
    website PR after green checks and verify the deployed site with the same suite.
- [x] F3. Finalize the adoption record and pre-integration gates.
  - Created: 2026-12-30T17:40:44Z
  - Commits: `d98f10d`.
  - Tests: run the three mandatory Mate pre-PR gates and verify documentation links.
  - Verified: `bun run test:ci` passed 29 Jest tests, 12 snapshots and 15 Chromium
    interactions; grammar runtime tests passed 5 cases and highlighter tests passed
    2 cases. Release/spec/checklist links were reviewed in both directions.
  - Record implementation/deployment commit references and workflow evidence.
  - Integration follows feature-to-beta and beta-to-main PRs, each gated by CI.

## Progress Log

- 2026-12-30T17:40:44Z — F0 — The maintainer approved completing the 0.10.0 release
  and website adoption, including publishing and merging the necessary PRs. GitHub
  Status reports Actions operational; only the canceled Darwin job was retried.
- 2026-12-30 — F2 — Website `1046749`/`e02b7eb` — Updated only the two direct Mate
  pins, matching six-package lockfile entries and runtime documentation. Local,
  PR, post-main and deployed browser checks passed; v1.2.3 records the website
  release. Hosted Darwin verification was still pending at deployment.
- 2026-12-30 — F1 — `cc097f7` — Fresh full matrix `52808649451` passed after the old queued
  fourth retry was canceled. The source SHA and 0.10.0 input were unchanged;
  downloaded Darwin/Linux/Windows reports all passed. Earlier failed/canceled
  attempts remain historical evidence, not successful checks.
- 2026-12-30 — F3 — `d98f10d` — All mandatory local pre-PR gates passed after
  recording the verified release, complete public-install matrix and deployed
  website. The changed Mate files are documentation/checklist evidence only.

Related: [[docs/release/props-beta-validation]], [[docs/release/stable-publication]], [[features/012-props-v1/checklist]].
