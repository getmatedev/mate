# Mate CLI Runtime Commands Checklist

## Git Setup
- [x] F0. Create feature branch `feature/mate-cli-runtime-commands` before starting implementation
  - Commits: n/a (branch created, no commit required)
- [x] F0.1 Commit this checklist as baseline with clean subject + footers (`Feature: mate-cli-runtime-commands`, `Checklist: setup`)
  - Commits: 2407d2b

## Scope
- [x] F1. Define scope and acceptance criteria for `compile`, `grammar`, and `captures` commands
  - Commits: 605501f
  - Scope:
    - `mate compile <file.mate>` compiles to stdout by default and supports `--out <file.js>`.
    - `mate grammar <file.mate>` prints parsed AST (`tree` default, `--format json` optional).
    - `mate captures <file.mate>` prints captures from `highlights.scm` (`--json` optional).
  - Acceptance Criteria:
    - Commands run from installed `@getmate/mate` without local wasm builds.
    - `mate --version` works after clean install.
    - CI release checks validate wasm generation command execution and artifact presence.
- [~] F2. Define package runtime contract for `@getmate/mate`, `@getmate/compiler`, and `@getmate/tree-sitter-mate`

## Implementation
- [ ] F3. Add `mate compile <file.mate>` command wiring to compiler runtime
- [ ] F4. Add `mate grammar <file.mate>` command to print AST
- [ ] F5. Add `mate captures <file.mate>` command to print query captures
- [ ] F6. Refactor `@getmate/tree-sitter-mate` package to runtime-only publish layout
- [x] F7. Add release guards to verify wasm generation commands and artifacts before publish
  - Commits: d7c44e4

## Verification
- [ ] F8. Add/update tests for new CLI commands
- [ ] F9. Add smoke tests for published package behavior (`mate --version`, `compile`, `grammar`, `captures`)

## Documentation
- [x] F10. Update `packages/mate/README.md` command docs
  - Commits: 0c05ab6
- [ ] F11. Update release workflow and package contract docs

## Completion
- [ ] F12. Final pass and mark feature complete
- [ ] F13. Create GitHub pull request after checklist completion

## Progress Log
- 2026-05-23 — F0 — n/a — Branch `feature/mate-cli-runtime-commands` created from `main`.
- 2026-05-24 — F1 — 605501f — Scope and acceptance criteria documented.
- 2026-05-24 — F7 — d7c44e4 — Added template sync task, CI check, and contract tests.
- 2026-05-24 — F10 — 0c05ab6 — Documented template sync/check workflow in Mate README.

## Notes
- Keep exactly one `[~]` item active while implementing.
- For each `[x]` item, add a `Commits:` line under the item.
