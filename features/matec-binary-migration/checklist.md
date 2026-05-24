# Matec Binary Migration Checklist

## Git Setup
- [x] F0. Create feature branch `feature/matec-binary-migration` before starting implementation
  - Commits: n/a (branch created, no commit required)
- [x] F0.1 Commit this checklist as baseline with traceability footers (`Feature: matec-binary-migration`, `Checklist: setup`)
  - Commits: 416e3ae

## Scope
- [x] F1. Define runtime/release naming contract for native binary and assets (`mate` -> `matec`)
  - Commits: a4b6fe0

## Implementation
- [x] F2. Rename Rust CLI bin target from `mate` to `matec`
  - Commits: a4b6fe0
- [x] F3. Update release workflow and packaging scripts to publish `matec-v<version>-<target>`
  - Commits: a4b6fe0
- [x] F4. Update installer/runtime lookup to resolve `matec`/`matec.exe`
  - Commits: a4b6fe0
- [x] F5. Keep JS package API compatibility while switching native artifact names
  - Commits: a4b6fe0

## Verification
- [x] F6. Add/update tests for installer artifact name and binary lookup
  - Commits: a4b6fe0
- [x] F7. Validate release asset preparation outputs `matec-v*` checksums entries
  - Commits: a4b6fe0

## Documentation
- [x] F8. Update package and architecture docs for `matec` naming
  - Commits: a4b6fe0, 4f308dd

## Completion
- [x] F9. Final validation and checklist close
  - Commits: c625bb5
  - Validation: `bun run --filter @getmate/compiler test` passed.
- [x] F10. Prepare PR with governance rules
  - Commits: b17dcdb
  - PR: https://github.com/getmatedev/mate/pull/49

## Progress Log
- 2026-05-24 — F0 — n/a — Created branch `feature/matec-binary-migration` from `main`.
- 2026-05-24 — F0.1 — 416e3ae — Baseline checklist committed with traceability footer.
- 2026-05-24 — F1/F2/F3/F4/F5 — a4b6fe0 — Renamed native compiler binary and release/install asset naming from `mate` to `matec` while preserving `mate` JS CLI entrypoint.
- 2026-05-24 — F6 — a4b6fe0 — Added installer naming tests for `nativeBinaryName` and `releaseArtifactName`.
- 2026-05-24 — F7 — a4b6fe0 — Validated synthetic release packaging outputs `matec-v*` entries in checksums.
- 2026-05-24 — F8 — a4b6fe0 — Updated compiler and mate docs to document `matec` native binary naming.
- 2026-05-24 — F8 — 4f308dd — Corrected compiler READMEs to reflect the real native CLI API (`matec <file>` and `--out` only).
- 2026-05-24 — F9 — c625bb5 — Final validation passed for compiler installer suite on `matec` naming.
- 2026-05-24 — F10 — b17dcdb — Opened PR #49 with issue linkage (`Closes #48`) and `enhancement` label.
- 2026-05-24 — F9 — pending — Fixed CI by syncing scaffold template dependency versions (`@getmate/mate` -> `^0.7.0`).

## Notes
- Keep exactly one `[~]` item active while implementing.
- For each `[x]` item, add a `Commits:` line under the item.
