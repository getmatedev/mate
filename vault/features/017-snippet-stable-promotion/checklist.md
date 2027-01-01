# Snippet Stable Promotion Preparation

Source feature: [#89](https://github.com/getmatedev/mate/issues/89)
Implementation PR: [#153](https://github.com/getmatedev/mate/pull/153), merged to beta
Branch: `feature/snippet-stable-promotion`
Promotion PR: [#155](https://github.com/getmatedev/mate/pull/155), merged at `4c4b36a`.

## Scope

Consolidate the verified `0.11.0-beta.1` delivery, synchronize language/package
documentation and prepare the governed `beta` to `main` promotion. Documentation
first follows the feature-to-beta route. The expected normal candidate is `0.11.0`;
the release preflight remains authoritative for the actual version.

This checklist records promotion preparation. Subsequent normal publication,
public verification and website adoption are recorded in
[[features/018-snippet-release-adoption/checklist]] and
[[docs/release/snippets-beta-validation]].

## Checklist

- [x] F0. Initialize promotion preparation from the verified beta source.
  - Created: 2026-12-31T23:06:57Z
  - Commits: `da71cbd`.
  - Baseline: `25299042834720fb863b331f4b53bb732cde04ac`; clean working tree,
    no existing open promotion PR, beta tag `v0.11.0-beta.1`, latest `0.10.0`.
- [x] F1. Persist beta publication and public-consumer evidence in the vault.
  - Created: 2026-12-31T23:06:57Z
  - Commits: `b8e2dfa`.
  - Validate source/tag/run identity, six package versions/channels and provenance,
    exact-version platform reports, snippet behavior and canonical starter evidence.
- [x] F2. Synchronize public documentation and language implementation status.
  - Created: 2026-12-31T23:06:57Z
  - Commits: `d30bed5`.
  - Replace obsolete source-only guidance with the published beta entry point;
    retain the verified normal-release baseline and explicit language boundaries.
- [x] F3. Validate the documentation and prepare promotion governance.
  - Created: 2026-12-31T23:06:57Z
  - Commits: `0964a6b`.
  - Gates: whitespace/link review, CI policy, release policy and all mandatory
    pre-push checks. Verify the only-beta-to-main source guard and PR labels/body.
  - Follow-through: integrate the documentation through beta, verify its CI/release
    planning outcome, then open the beta-to-main promotion and verify its checks.
  - CI route: the package README intentionally requires the full route; the later
    main promotion also contains compiler/runtime changes and must run full validation.
  - Verified locally: 37 Jest tests, 12 snapshots, 16 Chromium Storybook interactions,
    9 grammar runtime tests, 2 highlighter tests, 8 CI-policy tests and 38 release
    tests. The main source guard accepts beta; protection still enforces its five
    app-bound checks, freshness and administrator enforcement.
  - Documentation links were checked against the published beta source. Package
    links use that immutable tag so they resolve before main promotion.

## Progress Log

- 2026-12-31T23:06:57Z — F0 — `da71cbd` — The maintainer requested continuation with release
  evidence/documentation and promotion-PR preparation after verified beta delivery.
  The feature branch starts at the beta merge source; main remains at `7f7b7fd`.
- 2026-12-31 — F1 — `b8e2dfa` — Promoted verified publication, package/provenance,
  public snippet-consumer and three-platform installation evidence into the release
  vault. Added links to the implementation and promotion-preparation checklists.
- 2026-12-31 — F2 — `d30bed5` — Updated root/compiler installation guidance and the
  language expected/current/gap record to the verified public beta. The normal
  channel remains documented as 0.10.0 pending an actual normal publication.
- 2026-12-31 — F3 — `0964a6b` — All mandatory local gates pass. One release-policy
  fixture hit its five-second timeout while browser validation ran concurrently;
  rerunning the unchanged release suite alone passed all 38 tests. Main guard and
  branch protection were verified, with no policy changes.
- 2026-12-31 — Promotion follow-through — `4c4b36a` — #155 merged to main and
  published normal 0.11.0. The exact-version public matrix and isolated consumer
  passed. Website adoption was completed on 2027-01-01 through website #24;
  [[features/018-snippet-release-adoption/checklist]] holds the delivery closure.

Related: [[features/016-snippet-composition/checklist]], [[features/018-snippet-release-adoption/checklist]], [[docs/language/mate-spec/05-snippets]], [[docs/release/snippets-beta-validation]], [[docs/release/stable-publication]].
