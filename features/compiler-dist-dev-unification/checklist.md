# Compiler Dist Dev Unification Checklist

![Mate logo](./assets/mate-logo.png)

## Recommended Execution Order
- [x] F0. Baseline and branch traceability for this feature.
  - Commits: 89d5eaa
- [~] F1. Define unified `dist + dev` contract for `packages/compiler`.
- [ ] F2. Rewire compiler runtime packaging to publish from package root `dist/`.
- [ ] F3. Migrate release/version sync paths away from `packages/compiler/npm`.
- [ ] F4. Remove legacy `packages/compiler/npm` package surface.
- [ ] F5. Validate runtime, installer, and consumer compatibility.

## Git Setup
- [x] F0.1 Ensure branch is `feature/compiler-dist-dev-unification`.
  - Commits: 89d5eaa
- [x] F0.2 Commit this checklist baseline with traceability footers.
  - Commits: 89d5eaa

## Compiler Runtime Contract (`dist + dev`)
- [ ] F1. Define target structure in `packages/compiler`:
  - `dist/index.js`
  - `dist/install.js`
  - `dist/wasm/matec.js`
  - `dist/wasm/matec.wasm`
  - `dist/vendor/<target>/matec(.exe)`
  - `dev/` for internal development sources/tooling.
  - Commits: pending
- [ ] F2. Resolve runtime naming consistency (`matec.js`/`matec.wasm`) and remove legacy ambiguity.
  - Commits: pending

## Build and Package Surface
- [ ] F3. Add/adjust `build:dist` flow to assemble runtime artifacts into `dist/`.
  - Commits: pending
- [ ] F4. Update `packages/compiler/package.json` (`main`, `exports`, `files`, scripts) to runtime-only publish contract.
  - Commits: pending
- [ ] F5. Ensure runtime JS loader paths match generated/copied artifact locations.
  - Commits: pending

## Release and Versioning
- [ ] F6. Update `.releaserc.json` publish target from `packages/compiler/npm` to `packages/compiler`.
  - Commits: pending
- [ ] F7. Update `scripts/release/sync-workspace-versions.ts` to stop syncing `packages/compiler/npm/package.json`.
  - Commits: pending
- [ ] F8. Update release workflow asset injection paths from `packages/compiler/npm/*` to `packages/compiler/dist/*`.
  - Commits: pending

## Docs and Cleanup
- [ ] F9. Update `docs/release/runtime-distribution.md` to document compiler single-package runtime distribution.
  - Commits: pending
- [ ] F10. Update `packages/compiler/README.md` and `packages/compiler/README.dev.md` to reflect `dist + dev` strategy.
  - Commits: pending
- [ ] F11. Remove `packages/compiler/npm/` and fix all references to that path.
  - Commits: pending

## Validation
- [ ] F12. Run compiler tests: `bun run --filter @getmate/compiler test`.
  - Commits: pending
  - Validation: pending
- [ ] F13. Run compiler build: `bun run --filter @getmate/compiler build`.
  - Commits: pending
  - Validation: pending
- [ ] F14. Smoke test runtime API and install API (`@getmate/compiler/install`) for target resolution.
  - Commits: pending
  - Validation: pending
- [ ] F15. Verify `@getmate/mate` continues consuming `@getmate/compiler` without regression.
  - Commits: pending
  - Validation: pending

## Completion
- [ ] F16. Final checklist close-out with commit traceability and validation evidence.
  - Commits: pending

## Progress Log
- 2026-05-25 — F0 baseline — 89d5eaa — Created checklist, feature asset scaffold, and baseline traceability commit.

## Notes
- Keep exactly one `[~]` item active while executing.
- Never mark `[x]` without implementation plus a real commit reference.
- Every completed item must include `Commits:` with hash(es).
