# Release Workflow

Feature work targets `beta`; promotion to `main` comes from `beta` in this repository.
`main` publishes stable versions with npm tag `latest`. `beta` publishes versions
such as `0.9.0-beta.1` with npm tag `beta`. Public alpha describes the product
readiness stage; its experimental package channel is `beta`.

## Integration setup

1. Establish the permanent `beta` branch from the current `main` history.
2. Integrate the workflow and configuration changes through the feature-to-beta
   and beta-to-main promotion path.
3. Configure main protection to require PRs, approvals, `Only beta can target main`,
   and the Tests workflow checks. Block force pushes/deletion and configure bypass
   according to the repository administration policy.
4. Verify the configured protection and both channels with actual workflow runs.

Repository settings are separate from the workflow files; record their verification
in [issue #65](https://github.com/getmatedev/mate/issues/65).

## Artifact contract

Release CI builds native binaries for macOS ARM64, Linux x64 GNU, and Windows x64
MSVC, plus the compiler/grammar WASM assets. A completed Tests workflow triggers
release preparation for its own branch; stale automatic runs are skipped.

`release-inventory.json` accompanies the release archives and `checksums.txt`.
It records exact package versions, channel, native download URLs, and canonical
starter provenance. Internal workspace package dependencies are pinned to the
same release version so prereleases resolve as one compatible package set.

The starter provenance file is required before publication. Missing target assets
or provenance make preparation fail instead of producing an incomplete inventory.

## Verification

```bash
bun run test:release
bun scripts/release/smoke-test-artifact-packaging.ts
```

Before public promotion, link anonymous download checks, the clean-install matrix,
and the deployed playground package versions in the
[alpha coordinator](https://github.com/getmatedev/mate/issues/102).
