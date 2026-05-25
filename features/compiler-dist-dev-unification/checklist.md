# Compiler Dist Dev Unification Checklist

![Mate logo](./assets/mate-logo.png)

## Recommended Execution Order
- [x] F0. Baseline and branch traceability for this feature.
  - Commits: 89d5eaa
- [x] F1. Define unified `dist + dev` contract for `packages/compiler`.
  - Commits: 5b773cc
- [x] F2. Rewire compiler runtime packaging to publish from package root `dist/`.
  - Commits: 5b773cc
- [x] F3. Migrate release/version sync paths away from `packages/compiler/npm`.
  - Commits: 5b773cc
- [x] F4. Remove legacy `packages/compiler/npm` package surface.
  - Commits: 5b773cc
- [x] F5. Validate runtime, installer, and consumer compatibility.
  - Commits: f75777d

## Git Setup
- [x] F0.1 Ensure branch is `feature/compiler-dist-dev-unification`.
  - Commits: 89d5eaa
- [x] F0.2 Commit this checklist baseline with traceability footers.
  - Commits: 89d5eaa

## Compiler Runtime Contract (`dist + dev`)
- [x] F1. Define target structure in `packages/compiler`:
  - `dist/index.js`
  - `dist/install.js`
  - `dist/wasm/matec.js`
  - `dist/wasm/matec.wasm`
  - `dist/vendor/<target>/matec(.exe)`
  - `dev/` for internal development sources/tooling.
  - Commits: 5b773cc
- [x] F2. Resolve runtime naming consistency (`matec.js`/`matec.wasm`) and remove legacy ambiguity.
  - Commits: 5b773cc

## Build and Package Surface
- [x] F3. Add/adjust `build:dist` flow to assemble runtime artifacts into `dist/`.
  - Commits: 5b773cc
- [x] F4. Update `packages/compiler/package.json` (`main`, `exports`, `files`, scripts) to runtime-only publish contract.
  - Commits: 5b773cc
- [x] F5. Ensure runtime JS loader paths match generated/copied artifact locations.
  - Commits: 5b773cc

## Release and Versioning
- [x] F6. Update `.releaserc.json` publish target from `packages/compiler/npm` to `packages/compiler`.
  - Commits: 5b773cc
- [x] F7. Update `scripts/release/sync-workspace-versions.ts` to stop syncing `packages/compiler/npm/package.json`.
  - Commits: 5b773cc
- [x] F8. Update release workflow asset injection paths from `packages/compiler/npm/*` to `packages/compiler/dist/*`.
  - Commits: 5b773cc

## Docs and Cleanup
- [x] F9. Update `docs/release/runtime-distribution.md` to document compiler single-package runtime distribution.
  - Commits: 5b773cc
- [x] F10. Update `packages/compiler/README.md` and `packages/compiler/README.dev.md` to reflect `dist + dev` strategy.
  - Commits: 5b773cc
- [x] F11. Remove `packages/compiler/npm/` and fix all references to that path.
  - Commits: 5b773cc

## Validation
- [x] F12. Add compiler runtime API tests mirroring `tree-sitter-mate` runtime test style (WASM load + `Mate().compile(...)` smoke).
  - Commits: 5b773cc
  - Validation: added `packages/compiler/test/runtime-api.test.js`
- [x] F13. Run compiler tests: `bun run --filter @getmate/compiler test`.
  - Commits: 5b773cc
  - Validation: passed
- [x] F14. Run compiler build: `bun run --filter @getmate/compiler build`.
  - Commits: f75777d
  - Validation: passed (warnings only)
- [x] F15. Smoke test runtime API and install API (`@getmate/compiler/install`) for target resolution.
  - Commits: 5b773cc
  - Validation: runtime smoke and installer unit tests passed
- [x] F16. Verify `@getmate/mate` continues consuming `@getmate/compiler` without regression.
  - Commits: de8991a
  - Validation: `bun run --filter @getmate/mate test` passed

## Completion
- [x] F17. Final checklist close-out with commit traceability and validation evidence.
  - Commits: f75777d

## Progress Log
- 2026-05-25 — F0 baseline — 89d5eaa — Created checklist, feature asset scaffold, and baseline traceability commit.
- 2026-05-25 — F1-F13/F15 — 5b773cc — Unified compiler runtime to `dist/`, removed `npm/` subpackage, switched installer to bundled-only vendor flow, and added runtime API tests.
- 2026-05-25 — F16 validation — de8991a — Verified `@getmate/mate` consumer tests after compiler runtime packaging migration.
- 2026-05-25 — F14/F17 — f75777d — Fixed rust dependency path to `tree-sitter-mate/grammar` and validated full `@getmate/compiler` build.
- 2026-05-25 — F1 alignment — f4fead6, e29ffe9 — Moved compiler development surface into `packages/compiler/dev` (`Cargo*`, `Makefile`, `src`, `wasm`, watch script), rewired scripts/workflows, and untracked generated dev artifacts.

## Notes
- Keep exactly one `[~]` item active while executing.
- Never mark `[x]` without implementation plus a real commit reference.
- Every completed item must include `Commits:` with hash(es).
