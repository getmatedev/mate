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

- [~] F0. Initialize the approved cross-repository adoption checklist and branches.
  - Created: 2026-12-30T17:40:44Z
  - Evidence: Mate starts from beta with the pending evidence edits; the isolated
    website worktree starts from main `19908c7`.
- [ ] F1. Finish hosted public-install verification and record release evidence.
  - Created: 2026-12-30T17:40:44Z
  - Tests: retry only the canceled Darwin job in `52757451845`; inspect its exact
    version, native downloads/checksums/execution, starter, dev/HMR and preview report.
  - Preserve the verified Linux/Windows and local consumer/provenance evidence.
- [ ] F2. Adopt and validate the exact website runtime package set.
  - Created: 2026-12-30T17:40:44Z
  - Tests: inspect all six resolved Mate package versions; run the existing
    production-preview browser suite and the repository's preview/Docker CI.
  - Update exact direct pins, lockfile and runtime documentation; integrate the
    website PR after green checks and verify the deployed site with the same suite.
- [ ] F3. Integrate the adoption record and complete release closure.
  - Created: 2026-12-30T17:40:44Z
  - Tests: run the three mandatory Mate pre-PR gates, verify documentation links,
    inspect PR checks and confirm the beta-to-main promotion route.
  - Record implementation/deployment commit references and workflow evidence.

## Progress Log

- 2026-12-30T17:40:44Z — F0 — The maintainer approved completing the 0.10.0 release
  and website adoption, including publishing and merging the necessary PRs. GitHub
  Status reports Actions operational; only the canceled Darwin job was retried.

Related: [[docs/release/props-beta-validation]], [[docs/release/stable-publication]], [[features/012-props-v1/checklist]].
