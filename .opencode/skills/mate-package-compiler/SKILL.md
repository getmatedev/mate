---
name: mate-package-compiler
description: Work on the Rust compiler internals under packages/compiler with source/runtime boundaries
metadata:
  author: Walter Zalazar
---

## What I do
- Update Rust source under `packages/compiler/dev/src/**/*`
- Keep `dev/` as source of truth and treat `dist/` as generated runtime artifacts
- Follow existing compiler, visitor, and traversal patterns in `compiler/`, `traits/`, and `strategies/`
- Keep JS runtime-facing behavior consistent with `packages/compiler/README.md` usage examples

## Repository boundaries
- Edit source files in:
  - `packages/compiler/dev/src`
  - `packages/compiler/dev/Cargo.toml`
  - `packages/compiler/dev/Makefile` (only when workflow changes are required)
- Do not hand-edit generated outputs in:
  - `packages/compiler/dist/**`
  - `packages/compiler/dev/wasm/**`
  - `packages/compiler/dev/target/**`

## Validation focus
- Confirm the CLI contract remains usable (`matec --help`, input file compile, `--out` path behavior)
- Confirm the WASM API contract remains usable (`Matec()` + `compile(source, name)`)
- Prefer `anyhow::Result` and `?` for error propagation, aligned with existing code style

## When to use me
Use this for Rust/compiler updates that impact parsing, transformations, CLI behavior, or WASM runtime behavior in `packages/compiler`.

Recommended verification commands:
- `make cli -C packages/compiler`
- `make wasm -C packages/compiler`
