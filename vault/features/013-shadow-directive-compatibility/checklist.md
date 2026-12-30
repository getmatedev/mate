# Shadow Directive Compatibility

Branch: `feature/shadow-directive-compatibility`
Base: `origin/beta` at `a0d2a18` (includes props PR #147).
Related issue: [props v1 #88](https://github.com/getmatedev/mate/issues/88).

## Scope

Repair the props validation regression that rejects the project's
`<!-- mate:shadow=open -->` configuration marker. Recognize top-level shadow
directives in the grammar, resolve only actual directive nodes, retain strict
syntax/ownership validation, and verify project/component/default precedence.
The existing #88 build authorization covers this compatibility fix and its gates.

The maintainer requested continuation with PR preparation on 2026-12-30. The PR
targets `beta` with the `bug` type label. Implementation and local validation are
complete; checklist items are closed as their commit references become available.

## Checklist

- [x] F0. Record the regression, contract, branch and validation plan.
  - Created: 2026-12-30T02:03:40Z
  - Commits: 3367655
  - Baseline evidence: the real plugin marker failed with `Mate 1:1: invalid Mate syntax` in the pre-fix WASM compiler while ordinary props source succeeded.
- [x] F1. Recognize and resolve source-level shadow directives without weakening syntax checks.
  - Created: 2026-12-30T02:03:40Z
  - Commits: cfc3591
  - Tests: header/footer directives, precedence matrix, all modes, invalid modes, literal/comment lookalikes, syntax and read-only locations, native CLI.
  - Evidence: grammar/queries and generated parser updated; the five initially failing shadow regression tests now pass.
- [x] F2. Verify the real plugin/WASM path and original-source diagnostics.
  - Created: 2026-12-30T02:03:40Z
  - Commits: cfc3591
  - Tests: actual plugin transform/load hooks, source diagnostics with the injected project line, compiler reuse after failure.
  - Evidence: all four new real-compiler plugin tests and the added WASM API regression pass.
- [x] F3. Exercise browser rendering and interactions for default/open/closed modes.
  - Created: 2026-12-30T02:03:40Z
  - Commits: cfc3591
  - Tests: actual Vite servers with default and project-open configurations, explicit component overrides, closed-root callback behavior.
  - Evidence: both new browser scenarios and four existing development/HMR tests pass.
- [x] F4. Run required gates and synchronize documentation and memory.
  - Created: 2026-12-30T02:03:40Z
  - Commits: cfc3591
  - Gates: grammar corpus/runtime; Cargo; WASM API; Vite plugin; Playwright; Jest/Storybook; highlighter/capture parity.
  - Evidence: all gates passed; new grammar runtime coverage is wired into CI, alongside existing Cargo/plugin/Playwright steps.

## Validation evidence

| Command | Result | CI coverage |
| --- | --- | --- |
| `bun run setup -- --yes` | Grammar, native/WASM, and playground regenerated successfully | Existing bootstrap step |
| `bun run --cwd packages/tree-sitter-mate/dev test:grammar` | 168 corpus cases passed | Existing grammar step |
| `cargo test --manifest-path packages/compiler/dev/Cargo.toml` | 21 passed (3 unit, 13 props, 5 shadow; tables include all precedence combinations) | Existing compiler regression step |
| `node --test packages/compiler/test/runtime-api.test.js` | 4 passed | Existing compiler runtime step |
| `bun run --filter @getmate/vite-plugin test` | 18 passed | Existing Vite plugin step |
| `bun test packages/tree-sitter-mate/test/runtime-api.test.js` | 5 passed, including the directive's capture/range | Added grammar runtime step |
| `CI=1 bun run --filter tests test:playwright` | 6 passed; real Vite servers on 4173 (default) and 4174 (project open) | Existing Playwright step |
| `CI=1 bun run test:ci` | 29 Jest tests, 12 snapshots, 15 Chromium Storybook interactions passed | Existing full test step |
| `bun run --filter @getmate/highlighter test` | 2 passed | Existing highlighter step |
| `bun run --filter @getmate/highlighter mate:capture:verify` | 26 Node/browser captures matched | Existing capture verification step |
| `git diff --check` | Passed | Local review |

The generated `grammar.json`, `node-types.json`, and `parser.c` were produced by
the standard build; the large parser diff is generated output. Native/WASM runtime
artifacts were regenerated rather than hand-edited. Existing compiler and
Storybook dependency warnings remain non-failing.

## Progress Log

- 2026-12-30T02:03:40Z — F0 — Created a clean branch from merged props on beta. The parser rejects the old configuration marker before code generation can resolve it. Existing helper tests only checked marker insertion, not real compilation.
- 2026-12-30T03:35:04Z — F1/F2 — Working tree: added source-level directives and CST-based mode selection, replacing raw-text scanning; kept original diagnostic coordinates and adjusted the plugin's synthetic line. Red native/plugin regressions now pass.
- 2026-12-30T03:35:04Z — F3/F4 — Working tree: all gates above passed. Real browser tests cover component overrides, property updates, clicks, and a closed-root public callback. Documentation, grammar capture coverage, and CI wiring are synchronized.
- 2026-12-30T03:41:52Z — F0 — Maintainer requested PR preparation. Rechecked the branch/base and reviewed source, tests, documentation, and generated metadata. Mandatory pre-PR `bun run test:ci`, grammar runtime, and highlighter gates passed again.
- 2026-12-30T03:41:52Z — F0 — `3367655` records the checklist baseline before committing the verified grammar/compiler/plugin compatibility fix.
- 2026-12-30T03:43:26Z — F1/F2/F3/F4 — `cfc3591` records the atomic grammar/compiler/plugin repair, generated artifacts, regression tests, CI wiring, and documentation. All checklist items have commit evidence and passing local validation.

Related: [[docs/language/mate-spec/04-shadow-dom]], [[docs/language/mate-spec/02-props]],
[[features/002-shadow-mode-options/checklist]], [[features/012-props-v1/checklist]].

Public beta validation exposed a separate ASI/starter blocker: [[features/014-starter-asi-compatibility/checklist]].
