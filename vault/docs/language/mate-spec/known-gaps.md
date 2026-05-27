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
