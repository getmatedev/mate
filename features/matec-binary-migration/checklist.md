# Matec Binary Migration Checklist

## Git Setup
- [x] F0. Create feature branch `feature/matec-binary-migration` before starting implementation
  - Commits: n/a (branch created, no commit required)
- [ ] F0.1 Commit this checklist as baseline with traceability footers (`Feature: matec-binary-migration`, `Checklist: setup`)

## Scope
- [~] F1. Define runtime/release naming contract for native binary and assets (`mate` -> `matec`)

## Implementation
- [ ] F2. Rename Rust CLI bin target from `mate` to `matec`
- [ ] F3. Update release workflow and packaging scripts to publish `matec-v<version>-<target>`
- [ ] F4. Update installer/runtime lookup to resolve `matec`/`matec.exe`
- [ ] F5. Keep JS package API compatibility while switching native artifact names

## Verification
- [ ] F6. Add/update tests for installer artifact name and binary lookup
- [ ] F7. Validate release asset preparation outputs `matec-v*` checksums entries

## Documentation
- [ ] F8. Update package and architecture docs for `matec` naming

## Completion
- [ ] F9. Final validation and checklist close
- [ ] F10. Prepare PR with governance rules

## Progress Log
- 2026-05-24 — F0 — n/a — Created branch `feature/matec-binary-migration` from `main`.

## Notes
- Keep exactly one `[~]` item active while implementing.
- For each `[x]` item, add a `Commits:` line under the item.
