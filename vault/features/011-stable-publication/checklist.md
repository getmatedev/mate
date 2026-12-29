# 011-stable-publication Checklist

Tracking: https://github.com/getmatedev/mate/issues/129

## Scope

- The maintainer approved latest publication before props work and the scoped native/WASM/test/preview builds across Mate, website, and templates.
- Target the first normal release at 0.9.0, with an exact expected-version guard against a different computed candidate. This is not a 1.0 API-stability declaration.
- Preserve native workflow identity, exact tested/current source validation, beta prereleases, OIDC-only publishing, and the beta-to-main source guard.
- Keep main's PR-only protection and zero required human approvals; release preparation must not push source commits.
- Publish and verify the complete compatible six-package/native/WASM/starter set before changing public onboarding/runtime pins.

## Execution

- [x] F0. Initialize the branch and approved rollout checklist.
  - Created: 2026-12-29T02:29:10Z
  - Commits: `65e9e57`.
- [x] F1. Support guarded native main/latest publication and beta prereleases.
  - Created: 2026-12-29T02:29:10Z
  - Commits: `cab8913`.
  - Verified: new policy/identity/planning tests failed against the beta-only implementation first; 38 release tests, 8 CI-policy tests, artifact packaging smoke, and all three mandatory local gates now pass. Logs: `mate-gates-7VPBeB`.
  - Tests first: branch/channel matrix, native identity, stale/invalid tested sources, expected candidate/version mismatch, subprocess rejection before package or registry I/O, and real configured stable/beta analysis.
  - Release configuration prepares package versions only in the build workspace and publishes tags/assets without git/changelog source commits.
  - During the first-release rollout, keep automatic dispatch beta-only while enabling an explicitly dispatched, version-guarded native-main publisher.
- [x] F2. Integrate the publisher and verify the first real stable publication.
  - Created: 2026-12-29T02:29:10Z
  - Commits: `9d2f667`, `3690c86`.
  - Verified: #141/#142 integrated the publisher; full post-main Tests `52447940612` passed. Native-main Release `52448638226` published 0.9.0 at the exact tested source/tag `3690c8601b60e679e695907d28418172bfd8642b`, without source commits.
  - Verified: six public npm tarballs and latest tags, six anonymous native archives/checksums, JS/WASM entrypoints, exact internal dependencies, and ten canonical starter digests. npm 11.21.0 signature/provenance audit passed with no invalid or missing entries; all six package attestations match native main/source/run.
  - Pass local gates and full PR checks through beta and main; dispatch main with the successful tested SHA and expected_version=0.9.0.
  - Verify all six registry packages, native/WASM assets, checksums, provenance, versions, and tag/source consistency.
- [x] F3. Validate the stable public installation on all supported platforms.
  - Created: 2026-12-29T02:29:10Z
  - Commits: `3690c86`.
  - Verified: public-version 0.9.0 matrix `52449800871` passed on all three targets in attempt 1; all downloaded JSON reports identify 0.9.0 and canonical starter 0.1.1 at `95d69af`, with executed native archives and create/dev/HMR/build/preview passing. Local Darwin public installation passed in 10.2s.
  - Verified: canonical template compatibility with MATE_VERSION=0.9.0 passed locally (4 unit tests and 1 browser test) and in hosted run `52449801306`.
  - Run the isolated public install matrix for the exact published version, including create/dev/HMR/build/preview and canonical starter provenance.
- [~] F4. Enable automatic main releases and update stable onboarding/runtime pins.
  - Created: 2026-12-29T02:29:10Z
  - Enable successful-main-push dispatch after first publication evidence; retain no-candidate build skips.
  - Update Mate CI/onboarding, the compatible website runtime, and starter documentation/compatibility evidence. Preserve unrelated local website changes.
- [ ] F5. Verify deployed behavior and close the rollout with durable evidence.
  - Created: 2026-12-29T02:29:10Z
  - Verify every integration's CI, live site, latest/beta channel state, and branch protections; complete #129 only with actual evidence.

## Progress Log

- 2026-12-29T02:29:10Z — F0 — `65e9e57` — Started feature/stable-publication from beta and fast-forwarded the existing main promotion history; all runtime files match the verified baseline.
- 2026-12-29 — F1 — `cab8913` — Implemented native-main/channel guards, expected-version validation through planning/preparation/publication, a post-build remote-head recheck, and commit-free release metadata. All local gates passed; phased integration precedes the real native-main publication.
- 2026-12-29T04:30:05Z — F2 — `9d2f667`, `3690c86` — Integrated #141/#142 after all required checks passed; native-main run `52448638226` published 0.9.0. The beta-push gate needed four infrastructure-only ARM64 retries; its fifth attempt passed. Public artifacts and all six native-main attestations were verified afterward.
- 2026-12-29T04:39:02Z — F3 — `3690c86` — Stable matrix `52449800871` passed all targets, with downloaded reports inspected. Canonical template run `52449801306` and local stable consumer tests also passed. Automatic main dispatch and onboarding integration are next.

Related: [[docs/release/stable-publication]], [[docs/release/public-alpha]], [[docs/release/ci-efficiency]].
