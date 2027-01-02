# Known Gaps (Expected vs Current)

This document tracks language behavior that is expected by design but not fully implemented or validated yet.

## Gap 001 - `#for` block support parity

- Status:
  - Resolved in compiler lowering and covered by behavior test:
    - `tests/src/x-for-of/x-for-of.mate`
    - `tests/src/x-for-of/x-for-of.test.js`

## Gap 002 - CLI AST/captures runtime verification

- Expected:
  - `mate <file>.mate --ast` and `mate <file>.mate --captures` produce stable outputs for auditing.
- Current:
  - Flags are documented in `packages/mate/README.md`.
  - In this environment, runtime verification may fail when native `matec` binary is not installed.
- Impact:
  - Toolchain readiness must be validated (`mate setup`) before running strict audits.

## Gap 003 - Nested element lowering (#23)

- Expected:
  - Interpolation and event handlers remain reactive at any element depth.
- Current release evidence:
  - Browser verification with the unchanged `0.8.0` compiler WASM reproduces
    literal `{count}` inside `<strong>` in the original counter case.
  - The test uses a locally assembled API wrapper because the published compiler
    package is missing its declared JavaScript entrypoint.
- Cause:
  - `HtmlASTVisitor::visit_element` emits unrecognized child nodes verbatim;
    nested `element` and `mustache_block_if` nodes previously took that path.
- Action:
  - Recurse through nested elements and dispatch nested conditionals.
  - Rust regression tests and the website browser regression cover the behavior.
- Status:
  - Resolved in regenerated local native/WASM artifacts: Cargo regression tests,
    Jest tests, and the Chromium Storybook interaction passed on 2026-12-23.
  - Fixture: `tests/src/x-counter-nested/`.
  - Published `0.8.0` remains affected. Public `0.9.0-beta.2` passed the standalone
    starter production build/preview and nested-counter `0` to `1` browser check
    on 2026-12-27, using registry packages rather than workspace runtime aliases.

- Normal-release verification:
  - Published `0.9.0` passed the same nested-counter regression through clean
    public CLI create/dev/HMR/build/preview on all three supported native targets
    in [run 52449800871](https://github.com/getmatedev/mate/actions/runs/52449800871)
    on 2026-12-29. The deployed website's 0.9.0 runtime also passed its nested
    counter and playground-editing browser scenarios.

## Gap 004 - Explicit public props (#88)

- Expected: [[docs/language/mate-spec/02-props]].
- Current: implemented in [[features/012-props-v1/checklist]], integrated into main
  and published in `0.10.0`. Public consumer/provenance evidence and the successful
  three-platform hosted matrix are tracked in [[docs/release/props-beta-validation]].
- Evidence: separate props metadata, default resets and read-only diagnostics;
  compiler-owned imported-component bindings; 19 Rust tests, 3 WASM API tests,
  and the parent/child Jest and Chromium interaction in `tests/src/x-props/`.
- Deferred boundaries: TypeScript (#84), full manifest (#87), rest/rename/bindable
  props, and reflection. These are explicit v1 boundaries, not supported syntax.

## Gap 005 - Shadow directives under strict props validation

- Expected: project/component/default precedence from [[docs/language/mate-spec/04-shadow-dom]].
- Current: resolved on 2026-12-30 with actual grammar nodes and compiler-owned
  mode resolution; published in `0.10.0`. The isolated public consumer passed all
  shadow configurations; see [[docs/release/props-beta-validation]].
- Evidence: native/WASM compilation, project/component/default precedence,
  source locations, non-configuration lookalikes, and browser interactions pass
  in [[features/013-shadow-directive-compatibility/checklist]].
- Root cause: the old marker was not grammar-valid and the old resolver searched
  raw text; helper-only tests did not exercise the plugin/compiler boundary.

## Gap 006 - Starter ASI before an attributed root

- Expected: [[docs/language/mate-spec/03-template#JavaScript/template boundary]].
- Historical regression: published `0.10.0-beta.1` fails the unchanged starter
  because the scanner produces a missing import semicolon before `<main class="app">`.
- Current: repaired in `0.10.0-beta.2` and normal release `0.10.0`. The unchanged
  starter passes native/WASM and public dev/HMR/build/preview verification.
- Evidence/action: [[docs/release/props-beta-validation]] and
  [[features/014-starter-asi-compatibility/checklist]]. Main promotion and exact
  normal-version public installation on all three supported targets are verified.

## Gap 007 - Mate-to-Mate snippet composition (#89)

- Expected: [[docs/language/mate-spec/05-snippets]].
- Current: implemented in [[features/016-snippet-composition/checklist]] and
  published in normal release `0.11.0`, following `0.11.0-beta.1`. Public packages,
  native/WASM output, snippet behavior, signed provenance, three-platform installation
  and website #24/v1.3.0 adoption are verified in [[docs/release/snippets-beta-validation]].
- Evidence: dedicated grammar nodes/captures, compiler symbols and readonly/arity
  diagnostics, owner-aware runtime, native/WASM parity, Jest/Storybook/Playwright
  lifecycle/HMR tests, and real TextMate/VSCode Extension Host coverage.
- Deferred boundaries: external HTML/React projection, nested/exported snippets,
  TypeScript and full component manifests/types. These remain explicit v1 exclusions.
- Status: v1 implementation, normal publication and website adoption are verified;
  execution records are in [[features/017-snippet-stable-promotion/checklist]] and
  [[features/018-snippet-release-adoption/checklist]].

## Gap 008 - Single-file checking and stable validation diagnostics (#90)

- Expected: [[docs/tooling/static-check]].
- Baseline: 0.13.0 exposes legacy message/location errors and tolerant source analysis,
  but no read-only CLI checker or stable codes for validation failures.
- Current implementation: [[features/022-static-check/checklist]] adds typed internal
  errors, full UTF-16 check ranges and native/JS/WASM check reports. Existing language
  rules and the legacy public Diagnostic shape/display remain intact.
- Evidence: 53 Cargo tests, 10 compiler API tests, package-assembly transport/cleanup
  checks, native/WASM/facade parity, browser checks and editor regression gates.
- Boundaries: first failure only, one file, existing validators; no JavaScript type
  checking, import resolution, project checking, warning policy or automatic repair.
- Publication status: normal 0.14.0 verified after 0.14.0-beta.1, including isolated
  native/WASM/facade/browser consumers and the exact-version platform matrix. See
  [[docs/release/static-check-validation]].
- Consumer status: normal 0.15.0 adds VSCode and Playground structured diagnostics,
  exact-range navigation and current-source invalidation. Website #27/v1.6.0 adopts
  it with a public check/JSON guide; 20 deployed browser scenarios pass. See
  [[docs/tooling/editor-diagnostics]] and [[docs/release/editor-diagnostics-validation]].

## Gap 009 - Directory-wide independent checking (#90/#72)

- Expected: [[docs/tooling/project-check]] defines deterministic file discovery,
  exclusions, aggregate reports and meaningful empty/error exit statuses.
- Baseline 0.15.0: native `main.rs` reads one source in check mode; the Node router delegates
  directory arguments but the native checker returns a file-read error.
- Gap: resolved for independent directory-wide validation; broader project configuration
  and cross-file compilation remain separate work under #72/#90.
- Action: [[features/024-project-check/checklist]] adds native filesystem orchestration
  around unchanged `check_mate` validation and CheckResult records. Preserve grammar,
  single-file/WASM/editor behavior and independent validation rather than import resolution.
- Implementation: native `project.rs`, directory CLI and repeatable exclusions pass
  native/facade/WASM parity and existing editor/browser gates. Normal 0.16.0 is
  verified on all three native targets with `project_check=true`; website #28/v1.7.0
  adopts it and all 20 production browser scenarios pass. See [[docs/release/project-check-validation]].

## Gap 010 - Snapshot-scoped component binding graphs (#90)

- Expected: [[docs/tooling/component-graph]] defines source/snapshot fingerprints,
  deterministic opaque IDs and explicit links among known declarations and uses.
- Current: native CLI and Rust/JS/WASM graph interfaces project shared source facts
  into deterministic nodes/edges with exact-source and graph fingerprints. Normal
  0.17.0 passes graph-enabled native/facade/browser checks on all three platforms;
  website #29/v1.8.0 adopts it with 24 passing production scenarios. See
  [[docs/release/component-graph-validation]].
- Gap: cross-file relationships, full data flow and patch/repair are separate research.
- Action: [[features/025-component-graph/checklist]] projects shared source facts only
  after existing source checks pass. Keep grammar, validators, current API schemas
  and lexical-scope behavior intact; represent conservative coverage explicitly.

## Gap 011 - Installed-version compiler guidance (#90)

- Expected: [[docs/tooling/bundled-skills]] defines offline language/diagnostics/graph
  guides, a versioned catalog and matching native/JS/WASM output.
- Baseline: 0.17.0 has inspection APIs but no `--skills` or `--skill` flags. Native
  builds precede package version synchronization, so Cargo/source versions cannot
  identify the published release automatically.
- Current: canonical guidance is embedded with build-time version metadata, exposed
  through native/CLI/JS/WASM and checked before publication. Normal 0.18.0 and its
  skills-enabled three-platform matrix are verified. Website #30/v1.9.0 adopts it
  with 28 passing production scenarios; see [[docs/release/bundled-skills-validation]].
- Gap: resolved for language/diagnostics/graph guidance; repair plans and checked
  patches remain separate research under #90.
- Action: [[features/026-bundled-skills/checklist]] embeds canonical sections, stamps
  the release candidate before builds and validates actual runtime guidance before
  publication. Keep language rules and file-operation contracts intact.

## Gap 012 - Read-only source repair decisions (#90)

- Expected: [[docs/tooling/repair-plans]] defines first-diagnostic decision plans
  for readonly props, known snippet arity and invalid shadow modes.
- Baseline: 0.18.0 has coded checks, source graphs and bundled guidance, but validators
  do not retain structured repair facts. Invalid source has no validated graph.
- Current: typed validator context feeds native/CLI/JS/WASM decision reports;
  normal 0.19.0 passes repair-enabled checks on all three native platforms. Website
  #31/v1.10.0 adopts it with 32 passing production scenarios. Evidence:
  [[docs/release/repair-plans-validation]].
- Gap: resolved for readonly props, known snippet arity and invalid shadow modes;
  executable checked patches remain a separate phase-5 scope.
- Action: [[features/027-repair-plans/checklist]] retains typed error-site context,
  preserves checker schemas/order and exposes read-only native/CLI/JS/WASM plans.

Related: [[docs/release/public-alpha]], [[docs/release/stable-publication]], [[docs/language/mate-spec/02-props]], [[docs/language/mate-spec/04-shadow-dom]], [[docs/language/mate-spec/05-snippets]], [[docs/release/props-beta-validation]], [[docs/release/snippets-beta-validation]], [[features/017-snippet-stable-promotion/checklist]], [[features/018-snippet-release-adoption/checklist]], [[docs/tooling/static-check]], [[features/022-static-check/checklist]]
