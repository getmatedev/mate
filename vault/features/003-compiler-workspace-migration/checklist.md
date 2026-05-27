# Compiler Workspace Migration Checklist

## Recommended Execution Order
- [x] O1. F0 baseline and branch traceability.
  - Commits: a4660d3
- [x] O2. F1-F3 workspace/package relocation and rename to `@getmate/compiler`.
  - Commits: 4e768ef, ba3349b
- [x] O3. F4-F5 compiler WASM runtime extraction from `@getmate/mate`.
  - Commits: ba3349b
- [x] O4. F6-F8 setup/dev/release path rewiring to `packages/*`.
  - Commits: ba3349b
- [x] O5. F9-F11 docs sync, verification, and PR preparation.
  - Commits: e2f8abb

## Git Setup
- [x] F0. Create feature branch `feature/compiler-workspace-migration` before starting implementation.
  - Commits: a4660d3
- [x] F0.1 Commit this checklist as baseline with traceability footers.
  - Commits: a4660d3

## Workspace Migration
- [x] F1. Move `src/mate-parser` to `packages/compiler`.
  - Commits: 4e768ef
- [x] F2. Move `src/tree-sitter-mate` to `packages/tree-sitter-mate`.
  - Commits: ba3349b
- [x] F3. Rename package from `@getmate/mate-parser` to `@getmate/compiler` and update workspace references.
  - Commits: ba3349b

## Compiler Runtime Packaging
- [x] F4. Move compiler runtime entrypoint from `packages/mate/index.js` to `packages/compiler/index.js`.
  - Commits: ba3349b
- [x] F5. Ensure `@getmate/compiler` publishes only universal WASM runtime artifacts (`index.js`, `mate.js`, `mate.wasm`).
  - Commits: ba3349b

## Mate Package Integration
- [x] F6. Make `packages/mate` depend on local `@getmate/compiler` and `@getmate/tree-sitter-mate`.
  - Commits: ba3349b
- [x] F7. Remove `mate.wasm` sync/copy logic into `packages/mate` during setup.
  - Commits: ba3349b

## Tooling and Release
- [x] F8. Update setup/dev/release scripts from `src/*` paths to `packages/*` paths.
  - Commits: ba3349b
- [x] F9. Update version sync and release publish targets for relocated packages.
  - Commits: ba3349b

## Documentation and Validation
- [x] F10. Update repository docs and internal references to new package locations/names.
  - Commits: ba3349b
- [x] F11. Run targeted checks for affected workspaces and close checklist.
  - Commits: e2f8abb
  - Validation: `bun run --filter @getmate/mate test` passed; `bun run --filter @getmate/tree-sitter-mate test` passed.

## Completion
- [x] F12. Prepare pull request with governance requirements.
  - Commits: 772b8a9
  - PR: https://github.com/getmatedev/mate/pull/37

## Installer Delegation Phase
- [x] F13. Remove compiler lifecycle install side effects and rename cargo scripts for explicit dev usage.
  - Commits: de77e17
- [x] F14. Add reusable compiler binary installer API (`installBinary`) in `@getmate/compiler`.
  - Commits: de77e17
- [x] F15. Delegate `@getmate/mate` installer implementation to compiler installer API.
  - Commits: de77e17
- [x] F16. Keep private artifact strategy without env token requirements.
  - Commits: de77e17
- [x] F17. Align mate/compiler artifact version contract for CI and release.
  - Commits: 7304def
- [x] F18. Add or update targeted tests for installer flow and monorepo skip behavior.
  - Commits: 7304def
- [x] F19. Update docs for compiler installer API and mate orchestration responsibilities.
  - Commits: de77e17
- [x] F20. Final validation pass, checklist close, and PR update.
  - Commits: 7304def
  - Validation: `bun run --filter @getmate/compiler test` passed; `bun run --filter @getmate/mate test` passed; `bun scripts/release/validate-orchestrator-versions.ts` passed.

## Progress Log
- 2026-05-23 — F0.1 — a4660d3 — Checklist baseline committed with feature and checklist footers.
- 2026-05-23 — F1 — 4e768ef — Moved Rust parser workspace from `src/mate-parser` to `packages/compiler`.
- 2026-05-23 — F2/F3/F4/F5/F6/F7/F8/F9/F10 — ba3349b — Migrated grammar workspace, compiler package naming/runtime, mate dependencies, and release/setup/docs paths.
- 2026-05-23 — hygiene — 3929a2e — Removed unrelated `mi-app-nuevo` files from tracked migration commits.
- 2026-05-23 — F11 (in progress) — pending — Ran targeted checks; mate tests pass and highlighter test suite currently fails due existing Jest ESM config issue.
- 2026-05-23 — F11 — pending — Verified relocated packages with `@getmate/mate` and `@getmate/tree-sitter-mate` test suites.
- 2026-05-23 — F12 — pending — Opened PR #37 linked to issue #36 and added `enhancement` label per fallback governance.
- 2026-05-23 — F13/F14/F15 — de77e17 — Moved installer logic to `@getmate/compiler/install` and made `@getmate/mate` install script delegate to compiler API.
- 2026-05-23 — F16/F19 — de77e17 — Removed token-based auth path and documented compiler installer responsibilities.
- 2026-05-23 — F17/F18 — 7304def — Added CI mate/compiler version-contract validation and compiler installer tests.
- 2026-05-23 — F20 — 7304def — Final validation executed and checklist installer delegation phase closed.

## Notes
- Keep exactly one `[~]` item active while executing.
- For each `[x]` item, add a `Commits:` line under the item.
