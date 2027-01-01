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
- [~] F3. Expose the library/WASM and CLI interfaces.
  - Created: 2027-01-01T08:04:10Z
  - Tests first: native/WASM JSON parity, errors/recovery, stdout/output handling,
    unchanged compile entry points, CLI routing and preservation of existing output.
- [ ] F4. Complete docs, regenerate assets and validate integration.
  - Created: 2027-01-01T08:04:10Z
  - Gates: setup, Cargo, compiler API, CLI/routing/packaging tests, editor regression,
    `test:ci`, grammar runtime and highlighter; confirm all new tests run in CI.
  - Open a conventional, labeled PR to beta after commit-linked completion and
    follow its checks until green or an evidenced blocker.

## Progress Log

- 2027-01-01T08:04:10Z — F0 — Authorized implementation and validation in Mate only.
  Started from beta and fast-forwarded main history to `fc22790` with identical
  contents. Existing component model and source-analysis facts are the foundation.
- 2027-01-01 — F1 — `a846c98` — Updated #87's obsolete baseline, defined schema 1
  and strict manifest versus tolerant analysis behavior, and opened implementation #158.
- 2027-01-01 — F2 — `2ccce60` — Added conservative native collection using shared
  parser/source facts; all 42 Cargo tests pass (seven manifest cases). Tree-sitter
  gives `undefined` its own node kind; both kinds retain the shadowing guard.

Related: [[docs/language/component-manifest]], [[docs/language/mate-spec/02-props]], [[docs/language/mate-spec/05-snippets]], [[features/016-snippet-composition/checklist]].
