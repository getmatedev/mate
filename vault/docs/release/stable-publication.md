# Stable Publication

## Approved scope

What: The maintainer approved implementing latest publication before props (#88),
with 0.9.0 as the first normal release, confirmed by configured analysis and publication.
The scoped build exception includes Mate, website, and templates.

Why: Before this rollout, npm latest pointed to 0.8.0 while the internally validated
baseline was available as 0.9.0-beta.5. A normal 0.x release distributes that baseline while the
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

## First-release rollout (completed)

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
on 2026-12-29. At publication, its tag and main both pointed to the tested source
`3690c8601b60e679e695907d28418172bfd8642b`; there was no release source commit.
At that verification, the beta channel remained at 0.9.0-beta.5 for all six packages.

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

## Automatic publication and onboarding

Mate [#143](https://github.com/getmatedev/mate/pull/143) and
[#144](https://github.com/getmatedev/mate/pull/144) integrated automatic main/beta
dispatch and 0.9.0 CI/onboarding defaults at main `987685f39b7b15ad97536161790ea253dd36ac9e`.
Both beta-push and promotion full checks passed with the normal-version defaults.
Native-beta [52454237443](https://github.com/getmatedev/mate/actions/runs/52454237443)
ran the matching-source plan, found no candidate, and skipped all artifact/publication jobs.
Post-main [Tests 52454683624](https://github.com/getmatedev/mate/actions/runs/52454683624)
passed in attempt 2 after an ARM64 runner-acquisition cancellation. Its successful
push automatically launched dispatcher [52456983630](https://github.com/getmatedev/mate/actions/runs/52456983630)
and native-main [52457002680](https://github.com/getmatedev/mate/actions/runs/52457002680).
The native plan used matching tested/current/source `987685f`, found no candidate,
and skipped native/WASM/publication jobs. Both release branches' automatic paths
are therefore observed, with latest=0.9.0 and beta=0.9.0-beta.5 reconfirmed for all
six packages after these runs.

Website [#22](https://github.com/getmatedev/website/pull/22) integrated the pinned
0.9.0 runtime, matching six-package lockfile, and latest getting-started guidance.
Main/tag v1.2.2 point to `19908c76e8c15c97baf904eae23b06a6c3be9593`.
[Post-main CI 52453317057](https://github.com/getmatedev/website/actions/runs/52453317057)
and [Release 52453317115](https://github.com/getmatedev/website/actions/runs/52453317115)
passed. Local production preview passed 6 browser scenarios (15.5s); after Dokploy
deployment, `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e` passed
all 6 scenarios (5.2s), including displayed version, home interaction, playground
editing, nested reactivity, redirects, and installation links.

Templates [#6](https://github.com/getmatedev/templates/pull/6) integrated normal
0.9.0 compatibility guidance at `cf6ccacd23f38a9c4d1a854fa3263b164b48cfa0`.
Post-main validation `52452961672`, compatibility `52452961813`, and release
`52453090094` passed; the published starter remains the verified immutable 0.1.1.
The separate exact-0.9.0 compatibility run is linked above.

Final protection audit confirmed Mate main's five GitHub Actions app-bound checks,
strict freshness, administrator enforcement, and zero required human approvals.
Main and beta still block deletion and force pushes. All implementation PRs and
cross-repository integration checks passed; [#129 closed on 2026-12-29](https://github.com/getmatedev/mate/issues/129#issuecomment-8175766570)
with the final publication, installation, automation, and deployed-site evidence.

Related: [[features/011-stable-publication/checklist]], [[docs/release/public-alpha]], [[docs/release/ci-efficiency]], [[docs/language/mate-spec/known-gaps]].

The subsequent props implementation is tracked in [[features/012-props-v1/checklist]].
Its corrected beta, completed main promotion and `0.10.0` publication are recorded
in [[docs/release/props-beta-validation]], including public consumer/provenance
evidence, website #23/v1.2.3 with deployed 0.10.0 browser verification, and the
successful three-platform hosted public-install matrix. Follow-through is tracked in
[[features/015-props-release-adoption/checklist]].

Snippet composition subsequently shipped in `0.11.0-beta.1` from `2529904` and
normal `0.11.0` from main `4c4b36a`. Its six-package main provenance, isolated
snippet/HMR consumer, exact-version three-platform matrix and website #24/v1.3.0
adoption are verified in [[docs/release/snippets-beta-validation]]. The deployed
website displays 0.11.0 and includes the tested snippet guide. Preparation and
delivery closure are tracked in [[features/017-snippet-stable-promotion/checklist]]
and [[features/018-snippet-release-adoption/checklist]].

The component manifest MVP subsequently shipped in `0.12.0-beta.1` from `ae5338f`.
Its public CLI/Node/browser consumer, package provenance and exact-version platform
matrix are verified in [[docs/release/component-manifest-validation]]. Authorized
normal promotion completed through #161 at `f6fa88f`, publishing `0.12.0` on latest.
The isolated manifest consumer, six-package main provenance and exact-version
three-platform matrix passed; [[features/020-manifest-stable-promotion/checklist]]
records the completed promotion.

The next consumer shipped in normal `0.13.0`: the Playground Manifest inspector
and website #26/v1.5.0 manifest guide. Package/source provenance, the exact-version
platform matrix and all 16 deployed website scenarios are verified in
[[docs/release/playground-manifest-validation]], with execution in
[[features/021-playground-manifest/checklist]].

Single-file static checks subsequently shipped in normal `0.14.0` from `1246c79`,
following `0.14.0-beta.1` from `6f0f52f`. Isolated checker/native/WASM/browser parity,
package provenance and the exact-version platform matrix are verified in
[[docs/release/static-check-validation]], with execution in
[[features/022-static-check/checklist]].

Structured editor diagnostics subsequently shipped in normal `0.15.0` from `45a62d5`,
after `0.15.0-beta.1` from `053f688`. VSIX/host validation, published Playground
markers/navigation, six-package provenance and the exact-version platform matrix
are verified in [[docs/release/editor-diagnostics-validation]]. Website #27/v1.6.0
adopts 0.15.0 and its check/JSON guide; all 20 production browser scenarios pass.
Execution is tracked in [[features/023-editor-diagnostics/checklist]].

Project checking subsequently shipped in normal `0.16.0` from `c8daf7a`, after
`0.16.0-beta.1` from `02b65c2`. Isolated native/facade/WASM parity, provenance and the
explicitly project-enabled three-platform matrix are verified in
[[docs/release/project-check-validation]]. Website #28/v1.7.0 adopts the normal
packages and directory/CI guide; all 20 production browser scenarios pass after
the maintainer relaunched deployment. Execution: [[features/024-project-check/checklist]].

ComponentGraph subsequently shipped in normal `0.17.0` from `2414b28`, after
`0.17.0-beta.1` from `5e58ed8`. Both isolated consumers, package provenance and the
explicitly graph/project-enabled matrix pass on all three native targets; see
[[docs/release/component-graph-validation]]. Website #29/v1.8.0 adopts 0.17.0 and
the graph guide, with all 24 production scenarios passing. Execution:
[[features/025-component-graph/checklist]].

Compiler-bundled skills shipped in normal `0.18.0` from `d7a91cd`, after
`0.18.0-beta.1` from `da0b279`. Native/WASM release stamping, actual pre-publication
guide parity, both isolated consumers and all six attestations are verified in
[[docs/release/bundled-skills-validation]]. The initial Darwin offline browser probe
exposed a test-fixture reload race; `8090186` prepares entries before Vite startup,
and the complete skills/graph/project-enabled matrix passes on all three targets.
Website #30/v1.9.0 adopts the normal packages and offline-guide page, with 28 passing
production scenarios. Execution: [[features/026-bundled-skills/checklist]].

Read-only repair plans shipped in normal `0.19.0` from `e83414a`, after beta
`0.19.0-beta.1` from `a38383b`. Native/facade/Node/browser decisions, exact checker
parity, source identity, signatures/provenance and the repair-enabled platform matrix
are verified in [[docs/release/repair-plans-validation]]. Website #31/v1.10.0 adopts
the public guide and normal packages with 32 passing production scenarios.
Execution: [[features/027-repair-plans/checklist]].
