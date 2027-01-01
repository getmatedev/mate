# Snippet Release Adoption

Branch: `feature/snippet-release-adoption` in Mate and website.
Related: [snippet #89](https://github.com/getmatedev/mate/issues/89),
[normal promotion #155](https://github.com/getmatedev/mate/pull/155).

## Scope

- Adopt the verified public `0.11.0` package set on the website and add a practical
  snippet guide with examples checked against the published compiler.
- Validate production preview, website CI/Docker, release identity and deployed
  browser behavior, following the requested continuation of the delivery plan.
- Record stable publication/adoption evidence and synchronize Mate onboarding and
  language status through the existing feature-to-beta-to-main documentation route.
- Use the scoped stable-publication/onboarding build permission for the required
  website production previews and repository test gates.
- Work in the isolated website checkout rooted at main `e02b7eb`; its original
  checkout has unrelated local changes. Mate starts from beta and fast-forwards
  main history to `4c4b36a`, with identical file contents.

## Checklist

- [x] F0. Initialize the adoption checklist and isolated branches.
  - Created: 2027-01-01T04:14:00Z
  - Commits: `812ba0f`.
- [x] F1. Update the website runtime and add verified snippet documentation.
  - Created: 2027-01-01T04:14:00Z
  - Commits: website `a178cc5`; Mate `8046e8d`.
  - Tests first: compile the displayed examples with the selected public runtime;
    exercise guide navigation, shared reactive captures and playground editing.
  - Keep the six resolved Mate packages aligned at 0.11.0 and preserve unrelated
    dependency versions. Cover explicit renderable props, implicit children,
    optional rendering/fallback, ownership and v1 limits.
  - Verified: four public-compiler example checks and eight production-preview
    Chromium scenarios pass (13.3s), including snippet editing and mobile navigation.
    The six-package lockfile update leaves unrelated versions unchanged.
- [x] F2. Integrate the website update and verify deployment.
  - Created: 2027-01-01T04:14:00Z
  - Commits: website `a178cc5`, `d8a4e8f`.
  - Gates: frozen install, example compilation, production-preview browser tests,
    PR preview/Docker CI, post-main CI and release, deployed-site browser suite.
  - Verified: website #24 merged after CI `53092289590` passed. Post-main CI
    `53092607151` and Release `53092607197` pass; tag v1.3.0 matches d8a4e8f.
    All eight scenarios pass on https://getmate.dev (7.5s), including the snippet
    guide's reactive example/editor and the mobile onboarding route.
- [x] F3. Synchronize Mate normal-release and adoption records.
  - Created: 2027-01-01T04:14:00Z
  - Commits: `d868eb8`.
  - Persist the exact normal-version publisher, public consumer/provenance and
    platform matrix, then website release/deployment evidence with bidirectional links.
  - Update normal onboarding/version guidance without changing source manifest versions.
- [x] F4. Validate the documentation closure for integration.
  - Created: 2027-01-01T04:14:00Z
  - Commits: `badcbe2`.
  - Run the three mandatory Mate pre-PR gates and review commit/checklist traceability.
  - Verified locally: 37 Jest tests, 12 snapshots, 16 Chromium Storybook interactions,
    9 grammar runtime tests and 2 highlighter tests pass. Release-tag documentation
    targets and bidirectional vault links were reviewed.
  - Follow-through: integrate documentation through beta/main PRs with green checks;
    verify release planning skips publication for the documentation-only closure.

## Progress Log

- 2027-01-01T04:14:00Z — F0 — `812ba0f` — Continuing the requested website adoption after
  verified normal 0.11.0 publication. The website worktree is clean at e02b7eb;
  the existing checkout's local changes remain separate from this delivery.
- 2027-01-01 — F1 — Website `a178cc5` — The same displayed sources drive compiler
  tests; the old 0.10.0 runtime and missing guide produced the expected red tests.
  Updating to 0.11.0 and adding the guide made compilation and live shared-counter
  editing pass. Mobile inspection exposed onboarding grid cards expanding to their
  code's minimum content width; explicit min-width zero fixes the reproduced overflow.
- 2027-01-01 — F2 — Website `d8a4e8f` — Integrated #24, verified the website's
  v1.3.0 release identity and post-main CI, and passed all eight deployed-site
  browser scenarios against the public Mate 0.11.0 runtime.
- 2027-01-01 — F3 — `d868eb8` — Recorded the normal 0.11.0 publisher, main provenance,
  public snippet consumer and platform matrix alongside the completed website
  deployment. Root/compiler onboarding and language status now describe the normal release.
- 2027-01-01 — F4 — `badcbe2` — Mandatory Mate pre-PR gates pass with the
  documentation closure. The source/runtime code remains the publicly verified
  normal-release implementation; the delivery record includes the live website proof.

Related: [[features/016-snippet-composition/checklist]], [[features/017-snippet-stable-promotion/checklist]], [[docs/release/snippets-beta-validation]], [[docs/language/mate-spec/05-snippets]], [[docs/release/stable-publication]].
