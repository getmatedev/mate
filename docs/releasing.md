# Release Workflow

Feature work targets `beta`; promotion to `main` comes from `beta` in this repository.
The maintainer approved normal publication from `main` to npm `latest` in
[#129](https://github.com/getmatedev/mate/issues/129). Beta continues to publish only
beta prereleases to npm `beta`; cross-channel versions are rejected.

The first normal release, `0.9.0`, passed real publication, artifact/provenance,
and clean-install verification on all three targets. Successful Tests pushes to
both main and beta now dispatch native publication for that tested branch. An
optional `expected_version` input can constrain a manually selected candidate
before building. A normal 0.x release does not declare a 1.0 API-stability contract.

## Integration setup

1. Establish the permanent `beta` branch from the current `main` history.
2. Integrate the workflow and configuration changes through the feature-to-beta
   and beta-to-main promotion path.
3. Configure main protection to require PRs with zero required human approvals,
   `Only beta can target main`, and the Tests workflow checks. Require up-to-date
   branches, enforce the rules for administrators, and block force pushes/deletion.
4. Verify native beta/main publication, channel separation, and no-candidate skips with actual workflow runs.

Repository settings are separate from the workflow files; record their verification
in [issue #65](https://github.com/getmatedev/mate/issues/65).

Current main protection requires a PR, the main-source guard, and all four Tests
checks, with up-to-date branches and administrator enforcement. The maintainer
explicitly chose zero required human approvals; appointing an independent reviewer
is not a prerequisite. Code-owner reviews and last-push approval are not required.
Beta also blocks deletion and force pushes.

## Artifact contract

Release CI builds native binaries for macOS ARM64, Linux x64 GNU, and Windows x64
MSVC, plus the compiler/grammar WASM assets. Successful eligible Tests push runs
trigger a dispatcher on main. It dispatches this workflow on the tested release
branch with `tested_sha`; the native run verifies that its SHA still matches both
that tested SHA and the current branch head. Publication rechecks the remote head
after builds, before invoking semantic-release. Stale sources and PR runs cannot
publish. Both main and beta pushes participate in automatic dispatch.

After head and OIDC readiness validation, preflight installs the locked release
dependencies without lifecycle scripts and runs the configured semantic-release
API in dry-run mode. Its plan determines whether native/WASM builds are needed.
No-release results skip those builds and the publication job; candidates retain
the complete artifact preparation/publication pipeline. Planning errors fail the
preflight, and candidate source/version validation must pass before builders run.

For an explicitly selected version, supply `expected_version` with the native
workflow dispatch. A different computed candidate fails preflight. The publication
job passes the planned version as `EXPECTED_RELEASE_VERSION`; preparation and the
publisher reject any drift before changing package files or the registry.

Dry-run planning still verifies repository access and generates release notes;
prepare, publish, channel mutation, success/fail hooks, and tag creation are
skipped. Configuration verification hooks must remain usable before artifacts
exist. A manual release dry run also skips builds when there is no candidate;
use the Tests workflow's manual dispatch for unconditional runtime validation.

See [CI validation routes](ci-validation.md) for documentation-only test routing.

The dispatcher uses the built-in GitHub token with actions:write and contents:read,
without an OIDC minting permission. The publisher has its normal native-branch OIDC
identity. Dispatch/control runs and publisher runs use separate concurrency groups.

GitHub workflow_run certificates identify the default branch. Rewriting GITHUB_SHA
or GITHUB_REF cannot change that signed identity and npm rejects the resulting
mismatched provenance. The publisher therefore requires a native main or beta
workflow_dispatch context and leaves every GitHub identity variable unchanged.
Its ref, ref name, source SHA, workflow ref, and workflow SHA must all agree.
The automatic path uses GitHub's documented workflow_dispatch API rather than
disabling provenance validation or falling back to an npm publishing token.

Branch/channel checks exist in the workflow gate, readiness/head policy, and
publisher boundary. Main requires normal versions; beta requires beta prereleases.
Mismatches are rejected before package inspection or registry mutation.

Release preparation synchronizes package versions and internal dependencies only
in the build workspace. The pipeline has no git/changelog release plugins and
does not push source commits, so it respects main's PR-only protection. Published
versions are recorded by tags, GitHub release notes, package metadata, and release
inventories. Source manifests and the historical CHANGELOG do not necessarily
contain the newest published version. Tags point to the exact tested source.

Compiler guidance is compiled before package metadata synchronization. Native and
WASM builder steps receive `MATE_RELEASE_VERSION` from the validated preflight
candidate. Before publication, `node scripts/release/verify-bundled-skills.mjs
<expected-version>` compares actual native and WASM catalog/guide reports and rejects
development builds, version mismatches, missing guides or divergent content. Runtime
environment variables do not replace embedded metadata. Source builds without the
release variable are explicitly marked as development builds; Cargo's internal crate
version is not a published Mate version.

`release-inventory.json` accompanies the release archives and `checksums.txt`.
It records exact package versions, channel, native download URLs, and canonical
starter provenance. Internal workspace package dependencies are pinned to the
same release version so prereleases resolve as one compatible package set.

The starter provenance file is required before publication. Missing target assets
or provenance make preparation fail instead of producing an incomplete inventory.

## Trusted Publishing setup

Before enabling an OIDC release, configure a GitHub Actions Trusted Publisher in
the npm settings of each of these packages:

- `@getmate/compiler`
- `@getmate/tree-sitter-mate`
- `@getmate/highlighter`
- `@getmate/mate`
- `@getmate/playground`
- `@getmate/vite-plugin`

Use organization `getmatedev`, repository `mate`, workflow filename `release.yml`,
and allow direct `npm publish`. Leave the environment name empty: the release job
does not select a GitHub environment. Configure the publishers when the workflow
is ready; npm requires the first successful publication within two days of setup.

The workflow grants `id-token: write`, installs npm `11.21.0` with Node.js 22, and
publishes without `NPM_TOKEN` or `NODE_AUTH_TOKEN`. GitHub tags and assets continue
to use the built-in `GITHUB_TOKEN`. Public packages declare the same repository
and permit automatic provenance generation.

The preflight checks the runner context, OIDC request fields, toolchain minimums,
and registry configuration. `npm publish` verifies the package trust bindings;
neither `npm whoami` nor a dry run proves OIDC publish authorization. Retire the
repository `NPM_TOKEN` secret and its npm token after real OIDC publication and
artifact/provenance verification, once every active release workflow has migrated.
The default branch's workflow must be checked separately from beta.

### Verified normal rollout

[Release 0.9.0](https://github.com/getmatedev/mate/releases/tag/v0.9.0) was published
by [native-main run 52448638226](https://github.com/getmatedev/mate/actions/runs/52448638226).
The source, tag, and main head at publication were
`3690c8601b60e679e695907d28418172bfd8642b`. All six packages are on latest, their
internal dependencies are pinned to 0.9.0, and native archives/WASM/starter contents
were verified. npm 11.21.0 signature auditing verified all six main/source/run
attestations with no invalid or missing entries.

[Public-install matrix 52449800871](https://github.com/getmatedev/mate/actions/runs/52449800871)
passed on all three targets with exact version 0.9.0 and canonical starter 0.1.1.
It is the default version for public-install checks and onboarding. The beta tag
remains 0.9.0-beta.5. See `vault/docs/release/stable-publication.md` and #129 for
the source/verification record and cross-repository deployment evidence.

### Historical beta rollout

[Release 0.9.0-beta.3](https://github.com/getmatedev/mate/releases/tag/v0.9.0-beta.3)
was published by [manual OIDC run 52055946843](https://github.com/getmatedev/mate/actions/runs/52055946843).
All six npm connections report Valid. Registry signatures and provenance were
verified using `npm audit signatures --json --include-attestations` with npm
11.21.0, including each package's workflow, source commit, and artifact digest.

Promotion [#120](https://github.com/getmatedev/mate/pull/120) migrated the default
main workflow to OIDC with beta-only publication. A manual main dispatch with
`dry_run=false` was fully skipped in [run 52081033619](https://github.com/getmatedev/mate/actions/runs/52081033619),
and latest remains 0.8.0. Both supported branch workflows now omit legacy npm
credentials. The completed automatic-publication and token-retirement evidence is
tracked in [#112](https://github.com/getmatedev/mate/issues/112).

The corrected automatic chain is verified by dispatcher
[52094500272](https://github.com/getmatedev/mate/actions/runs/52094500272) and native
beta publisher [52094514710](https://github.com/getmatedev/mate/actions/runs/52094514710),
which published 0.9.0-beta.5 with valid provenance. The repository NPM_TOKEN secret
was removed, and the maintainer completed account-side revocation of
`mate-github-release`. npm confirmed `deleted 1 token` and an empty token list;
the repository Actions-secret list is also empty. Beta.4 remains a failed
historical preparation tag.

[Public-install matrix 52095892781](https://github.com/getmatedev/mate/actions/runs/52095892781)
passed on all three supported targets for beta.5, including native execution,
starter 0.1.1, dev/HMR, and build/preview. Post-promotion main Tests
[52094378902](https://github.com/getmatedev/mate/actions/runs/52094378902) also passed.
Earlier Darwin attempts failed runner acquisition before executing steps; the
successful retries completed all normal checks.

Reference: https://docs.npmjs.com/trusted-publishers/

## Local verification

```bash
bun run test:release
bun scripts/release/smoke-test-artifact-packaging.ts
```

Before public promotion, link anonymous download checks, the clean-install matrix,
and the deployed playground package versions in the
[alpha coordinator](https://github.com/getmatedev/mate/issues/102).
