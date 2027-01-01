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

- [~] F0. Initialize the adoption checklist and isolated branches.
  - Created: 2027-01-01T04:14:00Z
- [ ] F1. Update the website runtime and add verified snippet documentation.
  - Created: 2027-01-01T04:14:00Z
  - Tests first: compile the displayed examples with the selected public runtime;
    exercise guide navigation, shared reactive captures and playground editing.
  - Keep the six resolved Mate packages aligned at 0.11.0 and preserve unrelated
    dependency versions. Cover explicit renderable props, implicit children,
    optional rendering/fallback, ownership and v1 limits.
- [ ] F2. Integrate the website update and verify deployment.
  - Created: 2027-01-01T04:14:00Z
  - Gates: frozen install, example compilation, production-preview browser tests,
    PR preview/Docker CI, post-main CI and release, deployed-site browser suite.
- [ ] F3. Synchronize Mate normal-release and adoption records.
  - Created: 2027-01-01T04:14:00Z
  - Persist the exact normal-version publisher, public consumer/provenance and
    platform matrix, then website release/deployment evidence with bidirectional links.
  - Update normal onboarding/version guidance without changing source manifest versions.
- [ ] F4. Validate and integrate the documentation closure.
  - Created: 2027-01-01T04:14:00Z
  - Run the three mandatory Mate pre-PR gates and review commit/checklist traceability.
  - Integrate documentation through beta/main PRs with green checks; verify release
    planning skips publication for the documentation-only closure.

## Progress Log

- 2027-01-01T04:14:00Z — F0 — Continuing the requested website adoption after
  verified normal 0.11.0 publication. The website worktree is clean at e02b7eb;
  the existing checkout's local changes remain separate from this delivery.

Related: [[features/016-snippet-composition/checklist]], [[features/017-snippet-stable-promotion/checklist]], [[docs/release/snippets-beta-validation]], [[docs/language/mate-spec/05-snippets]], [[docs/release/stable-publication]].
