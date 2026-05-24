# Mate CLI Runtime Commands Checklist

## Git Setup
- [x] F0. Create feature branch `feature/mate-cli-runtime-commands` before starting implementation
  - Commits: n/a (branch created, no commit required)
- [ ] F0.1 Commit this checklist as baseline with clean subject + footers (`Feature: mate-cli-runtime-commands`, `Checklist: setup`)

## Scope
- [~] F1. Define scope and acceptance criteria for `compile`, `grammar`, and `captures` commands
- [ ] F2. Define package runtime contract for `@getmate/mate`, `@getmate/compiler`, and `@getmate/tree-sitter-mate`

## Implementation
- [ ] F3. Add `mate compile <file.mate>` command wiring to compiler runtime
- [ ] F4. Add `mate grammar <file.mate>` command to print AST
- [ ] F5. Add `mate captures <file.mate>` command to print query captures
- [ ] F6. Refactor `@getmate/tree-sitter-mate` package to runtime-only publish layout
- [ ] F7. Add release guards to verify wasm generation commands and artifacts before publish

## Verification
- [ ] F8. Add/update tests for new CLI commands
- [ ] F9. Add smoke tests for published package behavior (`mate --version`, `compile`, `grammar`, `captures`)

## Documentation
- [ ] F10. Update `packages/mate/README.md` command docs
- [ ] F11. Update release workflow and package contract docs

## Completion
- [ ] F12. Final pass and mark feature complete
- [ ] F13. Create GitHub pull request after checklist completion

## Progress Log
- 2026-05-23 — F0 — n/a — Branch `feature/mate-cli-runtime-commands` created from `main`.

## Notes
- Keep exactly one `[~]` item active while implementing.
- For each `[x]` item, add a `Commits:` line under the item.
