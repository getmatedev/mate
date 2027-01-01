# Playground Manifest Inspector and Public Guide

Branch: `feature/playground-manifest`.
Implementation: [#164](https://github.com/getmatedev/mate/issues/164).
Related: native manifest #158/#159 and differentiation strategy #86.

## Authorization

On 2027-01-01 the maintainer selected full delivery: builds, unit/browser/mobile
tests, commits/PRs, protected merges, package publication, website adoption and
deployment verification in `getmatedev/mate` and `getmatedev/website`. Scoped build
exception 7 is recorded in the global OpenCode AGENTS file. Existing website user
changes stay in their original checkout; website work uses the isolated worktree.

Baseline: normal 0.12.0 and main `d22af88`; the website uses 0.11.0. No new compiler
syntax or manifest schema is needed. Publication must precede website adoption.

## Implementation checklist

- [x] F0. Initialize scope, branch, contract and tracking.
  - Created: 2027-01-01T13:38:20Z
  - Commits: `61dd8c2`.
- [x] F1. Implement revision-safe compiler state and the Manifest inspector.
  - Created: 2027-01-01T13:38:20Z
  - Commits: `72f3a14`.
  - Test pending/ready/invalid states, compiler reuse, stale completions and recovery.
  - Show public/private/local facts, diagnostics and copyable JSON without inventing
    unknown contracts. Initial invalid source must remain editable.
  - Verified: 10 Playground units passed; the targeted package build and seven
    browser scenarios passed, including the final text-wrapping adjustment. Browser
    coverage found legacy debug-highlighting null dereferences during invalid edits;
    node guards and revision-matched cursor highlighting address the cause.
- [x] F2. Verify browser behavior, accessibility and responsive layout.
  - Created: 2027-01-01T13:38:20Z
  - Commits: `9155c64`.
  - Cover initial invalid source, edits/recovery, rapid edits, copy, source text
    escaping, metadata-only startup, view switching and mobile sizes.
  - Verify existing Focus/Debug/Codegen behavior and wire all tests into CI.
- [x] F3. Document the public Playground API and validate publication readiness.
  - Created: 2027-01-01T13:38:20Z
  - Commits: `2844852`.
  - Run required local gates and package/browser checks; record governed PR readiness.
  - Verified: targeted Playground build and 10 units; full Playwright suite 22/22
    (including recreation), root `test:ci` 37 units/12 snapshots/16 Storybook cases,
    grammar runtime 9/9 and highlighter 2/2. Frozen installation and npm pack dry-run
    pass; published files include the new runtime, README and Apache license.
  - CI coverage: existing Playground-unit and Playwright workflow steps run all new
    cases after setup. The test workspace now declares its Playground dependency;
    Bun normalized existing workspace ranges without changing external versions.

## Delivery follow-through

Open the governed PR to beta after implementation checklist completion. Follow
beta/main publication through successful checks and verify the actual
published version. Adopt that exact package set in the isolated website worktree,
add `/docs/manifest` with shared tested examples and an inspector link, verify
desktop/mobile and production preview, then merge and verify public deployment.
Record durable release/website evidence before completion.

## Progress Log

- 2027-01-01T13:38:20Z — F0 — `61dd8c2` — Full delivery authorized. The existing Playground
  compiles before constructing its editor, so initial invalid input prevents recovery;
  its compiler is also recreated per edit. The new lifecycle must address both.
- 2027-01-01 — F1 — `72f3a14` — Added revision-safe metadata/copy states, cached
  compiler initialization, metadata-only startup, responsive structured facts and
  literal JSON rendering. Invalid initial source remains editable; debug highlighting
  no longer dereferences missing nodes during edits. Ten unit tests pass.
- 2027-01-01 — F2 — `9155c64` — All 21 Playwright scenarios pass, including seven
  new inspector cases and 320/390/768px layouts. The tests consume the built package
  via an explicit workspace dependency and use the pinned installed Monaco assets.
  CI already runs the unit glob and browser suite after setup. Desktop/mobile
  screenshots were inspected; no page-wide overflow was observed.
- 2027-01-01 — F3 — `2844852` — Documented the optional initial view and metadata/
  preview boundary, added contributor/license files, and verified all mandatory
  local gates plus the 22-case browser suite. Core implementation is ready for PR;
  publication and website delivery remain in the authorized follow-through.

Related: [[docs/tooling/playground-manifest]], [[docs/language/component-manifest]], [[features/019-component-manifest/checklist]], [[docs/release/component-manifest-validation]].
