# Stable Publication

## Approved scope

What: The maintainer approved implementing latest publication before props (#88),
with 0.9.0 as the first expected normal release, pending configured release analysis.
The scoped build exception includes Mate, website, and templates.

Why: npm latest still points to 0.8.0 while the internally validated baseline is
available as 0.9.0-beta.5. A normal 0.x release distributes that baseline while the
language's public contract continues to evolve before 1.0.

Where: [#129](https://github.com/getmatedev/mate/issues/129), `docs/releasing.md`,
`.github/workflows/release.yml`, `.releaserc.json`, and `scripts/release/`.

## Release-source decision

What: Both beta and main use native workflow_dispatch publisher identities. Main
accepts normal versions for latest; beta accepts only beta prereleases. A release
must still refer to the current, tested checkout. An optional expected-version
input protects the first approved candidate, and publication must match its plan.

Why: OIDC provenance must describe the real workflow/ref/source. Rewriting GitHub
identity variables cannot change the signed source, and branch/channel confusion
must fail before builds or registry mutations.

Learned: The source is rechecked against the remote branch after artifact builds,
and the publisher must receive the preflight's version. Real local-remote regression
tests reject a head that advanced during builds, while preparation/publication
subprocess tests reject candidate drift before package or registry I/O. Strict
commit/version validation also rejects zero SHAs and trailing newlines.

## Protected-main metadata decision

What: Release preparation updates package versions and starter dependencies in the
build workspace. GitHub tags, release notes, inventory, and immutable package assets
record publication; the release pipeline does not push version/changelog commits
to source branches. Existing source manifests and CHANGELOG remain source/history,
not an authoritative indication of the newest published package version.

Why: Main requires PRs and CI with administrator enforcement. Removing the git and
changelog release plugins avoids a direct source push without weakening protection.
Keeping this behavior consistent across beta/main also avoids merge-only version
commits between channels. Package files are synchronized before npm pack validation.

## First-release rollout

1. Integrate and test native-main publishing while automatic dispatch stays beta-only.
2. Dispatch the successful main source with dry_run=false and expected_version=0.9.0.
   Analysis must confirm that candidate before artifact builds or publication.
3. Verify registry/native/WASM/starter contents, provenance, and clean installation
   on all three advertised targets.
4. Enable automatic main dispatch, then update CI/onboarding and the deployed
   website to the verified stable version. Validate compatible starter behavior.

Each stage requires recorded evidence; a dry run alone is not publication proof.
The initial build authorization is recorded in #129 and the global agent rules.

Implementation `cab8913` passed 38 release tests (including five real configured
analysis scenarios), 8 CI-policy tests, artifact packaging smoke, and the three
mandatory local gates.

## Verified 0.9.0 publication

What: [0.9.0](https://github.com/getmatedev/mate/releases/tag/v0.9.0) was published
to latest by native-main [run 52448638226](https://github.com/getmatedev/mate/actions/runs/52448638226)
on 2026-12-29. Both its tag and main remained at the tested source
`3690c8601b60e679e695907d28418172bfd8642b`; there was no release source commit.
The beta channel remains at 0.9.0-beta.5 for all six packages.

Why: Real registry and archive verification establishes delivery independently of
local fixtures or a successful dry run.

Where: Anonymous downloads verified six native archive checksums, all six npm
tarballs/entrypoints, JS/WASM assets, exact internal dependency versions, and the
CLI's ten canonical starter digests. Starter 0.1.1 retains canonical revision
`95d69afd7232b5a94667f1166ba2d36f9d3edc3c`; its injected Mate dependency is ^0.9.0.
`npm audit signatures --json --include-attestations` with npm 11.21.0 passed with
no invalid or missing entries. All six verified attestations match refs/heads/main,
workflow_dispatch, release.yml, the tested source, package digest, and
`52448638226/attempts/1`. Raw verification/audit records are in the session temporary
directory `mate-public-stable-0.9.0`.

Learned: A normal main release can publish tags, notes, and complete artifacts under
the existing PR-only protection when preparation makes no source commits. A fresh
manual Tests run does not replace a failed push check in the promotion's required
check set; the actual beta-push run was retried until it passed before merging.

## Verified public installation

The exact 0.9.0 [matrix 52449800871](https://github.com/getmatedev/mate/actions/runs/52449800871)
passed in attempt 1 on Darwin ARM64, Linux x64 GNU, and Windows x64 MSVC. Downloaded
JSON reports confirm native download/checksum/execution, exact package versions,
starter provenance, create/dev/HMR without reload, and production build/preview.
Reports are retained under `.release-validation/ci-52449800871/`.

- Darwin: kernel 24.6.0, Node v22.24.0, Bun 1.3.13.
- Linux: kernel 7.0.0-1018-aws, Node v22.23.5, Bun 1.3.13.
- Windows: 10.0.26100, Node v22.24.0, Bun 1.3.13.
- Local Darwin consumer: passed in 10.2s; `.release-validation/stable-0.9.0/darwin-arm64/`.
- Canonical template: MATE_VERSION=0.9.0 passed locally (4 unit tests and 1 browser
  test) and in [hosted run 52449801306](https://github.com/getmatedev/templates/actions/runs/52449801306).

After that evidence, automatic main dispatch and 0.9.0 CI/onboarding pins are being
integrated. Website 0.9.0 passed its six local production-preview scenarios; final
cross-repository integration and deployed-site verification remain pending.

Related: [[features/011-stable-publication/checklist]], [[docs/release/public-alpha]], [[docs/release/ci-efficiency]].
