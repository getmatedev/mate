# Matec Binary Migration Checklist

## Git Setup
- [x] F0. Create feature branch `feature/matec-binary-migration` before starting implementation
  - Commits: n/a (branch created, no commit required)
- [x] F0.1 Commit this checklist as baseline with traceability footers (`Feature: matec-binary-migration`, `Checklist: setup`)
  - Commits: 416e3ae

## Scope
- [x] F1. Define runtime/release naming contract for native binary and assets (`mate` -> `matec`)
  - Commits: pending

## Implementation
- [x] F2. Rename Rust CLI bin target from `mate` to `matec`
  - Commits: pending
- [x] F3. Update release workflow and packaging scripts to publish `matec-v<version>-<target>`
  - Commits: pending
- [x] F4. Update installer/runtime lookup to resolve `matec`/`matec.exe`
  - Commits: pending
- [x] F5. Keep JS package API compatibility while switching native artifact names
  - Commits: pending

## Verification
- [x] F6. Add/update tests for installer artifact name and binary lookup
  - Commits: pending
- [x] F7. Validate release asset preparation outputs `matec-v*` checksums entries
  - Commits: pending

## Documentation
- [~] F8. Update package and architecture docs for `matec` naming

## Completion
- [ ] F9. Final validation and checklist close
- [ ] F10. Prepare PR with governance rules

## Progress Log
- 2026-05-24 — F0 — n/a — Created branch `feature/matec-binary-migration` from `main`.
- 2026-05-24 — F0.1 — 416e3ae — Baseline checklist committed with traceability footer.
- 2026-05-24 — F1/F2/F3/F4/F5 — pending — Renamed native compiler binary and release/install asset naming from `mate` to `matec` while preserving `mate` JS CLI entrypoint.
- 2026-05-24 — F6 — pending — Added installer naming tests for `nativeBinaryName` and `releaseArtifactName`.
- 2026-05-24 — F7 — pending — Validated synthetic release packaging outputs `matec-v*` entries in checksums.

## Notes
- Keep exactly one `[~]` item active while implementing.
- For each `[x]` item, add a `Commits:` line under the item.
