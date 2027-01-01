# Native Component Manifest MVP

Research: [#87](https://github.com/getmatedev/mate/issues/87).
Implementation: [#158](https://github.com/getmatedev/mate/issues/158).
Branch: `feature/component-manifest`.

## Approved scope

The maintainer requested implementation and explicitly authorized native/WASM
regeneration, mandatory tests, tracking commits and a PR to beta on 2027-01-01.
The scoped build exception is recorded in the global OpenCode AGENTS file.
The work includes an updated research contract and a linked implementation issue.

One source file produces deterministic, compiler-owned metadata without executing
component JavaScript. Public props are separate from private state/local snippets;
declared facts, inferred hints and unknown contracts remain distinguishable.

## Checklist

- [x] F0. Initialize scope, branch and traceability.
  - Created: 2027-01-01T08:04:10Z
  - Commits: `d5cc811`.
- [x] F1. Define the schema/compatibility contract and update the research baseline.
  - Created: 2027-01-01T08:04:10Z
  - Commits: `a846c98`.
  - Record current data availability, uncertainty boundaries and prototype scope;
    create the implementation follow-up after documenting the design decisions.
- [x] F2. Implement manifest collection in the native compiler.
  - Created: 2027-01-01T08:04:10Z
  - Commits: `2ccce60`.
  - Tests first: identity/shadow, public versus private bindings, default hints,
    local snippets/renderable usage, dependencies, template facts and UTF-16 ranges.
  - Reject invalid source and preserve existing compilation/analysis behavior.
- [x] F3. Expose the library/WASM and CLI interfaces.
  - Created: 2027-01-01T08:04:10Z
  - Commits: `d0d86c3`.
  - Tests first: native/WASM JSON parity, errors/recovery, stdout/output handling,
    unchanged compile entry points, CLI routing and preservation of existing output.
- [x] F4. Complete docs, regenerate assets and validate integration.
  - Created: 2027-01-01T08:04:10Z
  - Commits: `f7b46a3`.
  - Gates: setup, Cargo, compiler API, CLI/routing/packaging tests, editor regression,
    `test:ci`, grammar runtime and highlighter; confirm all new tests run in CI.

## Delivery

[#159](https://github.com/getmatedev/mate/pull/159) merged into beta at `ae5338f`.
The exact `0.12.0-beta.1` public consumer, signed provenance and platform matrix
passed; see [[docs/release/component-manifest-validation]]. Normal `0.12.0` was then
published from main `f6fa88f` through #161 and verified with an exact-version public
consumer/platform matrix. Completed promotion is tracked in
[[features/020-manifest-stable-promotion/checklist]].

## Validation evidence

Local checks on 2027-01-01:

| Command | Result |
| --- | --- |
| `bun run setup -- --yes` | Native/WASM, grammar, playground and editor artifacts regenerated |
| `cargo test --manifest-path packages/compiler/dev/Cargo.toml` | 44 passed, including nine manifest cases |
| `node --test packages/compiler/test/runtime-api.test.js` | 9 passed, including native/WASM/facade parity and recovery |
| `bun run --filter @getmate/mate test` | 41 passed |
| `bun run test:release` | 38 passed; package assembly verifies the new API and allocation cleanup |
| `bun run test:ci` | 37 unit tests, 12 snapshots and 16 Storybook browser tests passed |
| `bun run --filter @getmate/tree-sitter-mate test` | 9 runtime tests passed |
| `bun run --cwd packages/tree-sitter-mate/dev test:grammar` | 173 corpus cases passed |
| `bun run --filter @getmate/highlighter test` | 2 passed |
| `bun run --filter tests test:playwright` | 14 browser/HMR regressions passed |
| `bun run --filter vscode-mate test` | 9 passed |
| `VSCODE_EXECUTABLE_PATH="/Applications/Visual Studio Code.app/Contents/MacOS/Code" bun run --filter vscode-mate test:host` | Installed 1.132.0 host passed |

CI coverage is already present in `.github/workflows/tests.yml`: all new native
cases run in the Cargo command, cross-interface/facade cases in the compiler runtime
API command, routing in the Mate CLI command, and packaging in `bun run test:release`.
The existing browser/editor gates exercise the shared parser/source-analysis
refactor. No new tests depend on unpublished registry packages.

## Progress Log

- 2027-01-01T08:04:10Z — F0 — Authorized implementation and validation in Mate only.
  Started from beta and fast-forwarded main history to `fc22790` with identical
  contents. Existing component model and source-analysis facts are the foundation.
- 2027-01-01 — F1 — `a846c98` — Updated #87's obsolete baseline, defined schema 1
  and strict manifest versus tolerant analysis behavior, and opened implementation #158.
- 2027-01-01 — F2 — `2ccce60` — Added conservative native collection using shared
  parser/source facts; all 42 Cargo tests pass (seven manifest cases). Tree-sitter
  gives `undefined` its own node kind; both kinds retain the shadowing guard.
- 2027-01-01 — F3 — `d0d86c3` — Added the WASM API and both CLI forms after
  failing boundary tests. Setup regenerated native/WASM/playground/editor artifacts;
  nine compiler API tests and 41 Mate CLI tests pass. The facade integration fixture
  uses the freshly built binary, avoiding stale workspace `vendor` artifacts.
- 2027-01-01 — F4 — `f7b46a3` — Documented the unreleased API/CLI and uncertainty
  boundaries, verified package assembly and WASM allocation cleanup after errors,
  completed the local gates above and confirmed existing CI covers every new test.
  The implementation checklist is complete; PR delivery and CI verification follow.

Related: [[docs/language/component-manifest]], [[docs/language/mate-spec/02-props]], [[docs/language/mate-spec/05-snippets]], [[features/016-snippet-composition/checklist]], [[docs/release/component-manifest-validation]], [[features/020-manifest-stable-promotion/checklist]].
