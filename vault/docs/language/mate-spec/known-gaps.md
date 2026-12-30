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
- Current: implemented and locally verified in [[features/012-props-v1/checklist]]
  on 2026-12-29; awaiting normal integration/publication.
- Evidence: separate props metadata, default resets and read-only diagnostics;
  compiler-owned imported-component bindings; 19 Rust tests, 3 WASM API tests,
  and the parent/child Jest and Chromium interaction in `tests/src/x-props/`.
- Deferred boundaries: TypeScript (#84), full manifest (#87), rest/rename/bindable
  props, and reflection. These are explicit v1 boundaries, not supported syntax.

## Gap 005 - Shadow directives under strict props validation

- Expected: project/component/default precedence from [[docs/language/mate-spec/04-shadow-dom]].
- Current: resolved locally on 2026-12-30 with actual grammar nodes and
  compiler-owned mode resolution; awaiting integration/publication.
- Evidence: native/WASM compilation, project/component/default precedence,
  source locations, non-configuration lookalikes, and browser interactions pass
  in [[features/013-shadow-directive-compatibility/checklist]].
- Root cause: the old marker was not grammar-valid and the old resolver searched
  raw text; helper-only tests did not exercise the plugin/compiler boundary.

## Gap 006 - Starter ASI before an attributed root

- Expected: [[docs/language/mate-spec/03-template#JavaScript/template boundary]].
- Current: published `0.10.0-beta.1` fails the unchanged starter because the scanner
  produces a missing import semicolon before `<main class="app">`.
- Repair: fixed and verified locally on 2026-12-30 with the unchanged starter in
  native, WASM and browser regressions; the published beta still requires replacement.
- Evidence/action: [[docs/release/props-beta-validation]] and
  [[features/014-starter-asi-compatibility/checklist]]. Promotion is gated on repair.

Related: [[docs/release/public-alpha]], [[docs/release/stable-publication]], [[docs/language/mate-spec/02-props]], [[docs/language/mate-spec/04-shadow-dom]], [[docs/release/props-beta-validation]]
