# Pure vs Impure Testing Rule

When writing or refactoring code, explicitly distinguish pure functions from impure functions.

## Core Policy

1. Prefer pure functions by default.
2. Keep side effects (I/O, network, filesystem, time, randomness, process/env access) at the edges.
3. Build core logic as pure units so unit tests can run without mocks.

## Test Strategy

1. Pure functions:
   - Test with direct input/output assertions.
   - Cover edge and boundary cases.
2. Impure functions:
   - Mock/stub I/O boundaries (inputs/outputs and external dependencies).
   - Assert orchestration behavior and error paths.

## Test File Location

- Keep test files colocated with the source under test (same directory).
- Follow existing local naming patterns (for example `*.test.js`, `*.test.ts`).

## Design Guidance

- If a function is hard to unit test, split it into:
  - a pure computation function, and
  - a thin impure wrapper for side effects.
