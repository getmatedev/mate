# Compiler Workspace Migration Checklist

## Recommended Execution Order
- [x] O1. F0 baseline and branch traceability.
  - Commits: a4660d3
- [ ] O2. F1-F3 workspace/package relocation and rename to `@getmate/compiler`.
- [ ] O3. F4-F5 compiler WASM runtime extraction from `@getmate/mate`.
- [ ] O4. F6-F8 setup/dev/release path rewiring to `packages/*`.
- [ ] O5. F9-F11 docs sync, verification, and PR preparation.

## Git Setup
- [x] F0. Create feature branch `feature/compiler-workspace-migration` before starting implementation.
  - Commits: a4660d3
- [x] F0.1 Commit this checklist as baseline with traceability footers.
  - Commits: a4660d3

## Workspace Migration
- [~] F1. Move `src/mate-parser` to `packages/compiler`.
- [ ] F2. Move `src/tree-sitter-mate` to `packages/tree-sitter-mate`.
- [ ] F3. Rename package from `@getmate/mate-parser` to `@getmate/compiler` and update workspace references.

## Compiler Runtime Packaging
- [ ] F4. Move compiler runtime entrypoint from `packages/mate/index.js` to `packages/compiler/index.js`.
- [ ] F5. Ensure `@getmate/compiler` publishes only universal WASM runtime artifacts (`index.js`, `mate.js`, `mate.wasm`).

## Mate Package Integration
- [ ] F6. Make `packages/mate` depend on local `@getmate/compiler` and `@getmate/tree-sitter-mate`.
- [ ] F7. Remove `mate.wasm` sync/copy logic into `packages/mate` during setup.

## Tooling and Release
- [ ] F8. Update setup/dev/release scripts from `src/*` paths to `packages/*` paths.
- [ ] F9. Update version sync and release publish targets for relocated packages.

## Documentation and Validation
- [ ] F10. Update repository docs and internal references to new package locations/names.
- [ ] F11. Run targeted checks for affected workspaces and close checklist.

## Completion
- [ ] F12. Prepare pull request with governance requirements.

## Progress Log
- 2026-05-23 — F0.1 — a4660d3 — Checklist baseline committed with feature and checklist footers.

## Notes
- Keep exactly one `[~]` item active while executing.
- For each `[x]` item, add a `Commits:` line under the item.
