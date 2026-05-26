# Known Gaps (Expected vs Current)

This document tracks language behavior that is expected by design but not fully implemented or validated yet.

## Gap 001 - `#for` block support parity

- Expected:
  - `{#for item of items} ... {/for}` compiles and renders with behavior equivalent to Lit list rendering.
- Current:
  - Grammar defines `mustache_block_for_of`.
  - Compiler visitor path appears to handle `mustache_statement` and `mustache_block_if` but does not show explicit `mustache_block_for_of` handling in the reviewed Lit strategy visitor.
  - No fixture/test coverage found under `tests/src/**/*.mate` for `#for`.
- Impact:
  - Components using `#for` are high risk and should be audited with warnings until full implementation and tests exist.
- Next:
  - Add fixture + snapshot for `#for`.
  - Implement or confirm compiler visitor support.
  - Upgrade auditor severity from warning to fail when contract is enforced.

## Gap 002 - CLI AST/captures runtime verification

- Expected:
  - `mate <file>.mate --ast` and `mate <file>.mate --captures` produce stable outputs for auditing.
- Current:
  - Flags are documented in `packages/mate/README.md`.
  - In this environment, runtime verification may fail when native `matec` binary is not installed.
- Impact:
  - Toolchain readiness must be validated (`mate setup`) before running strict audits.
