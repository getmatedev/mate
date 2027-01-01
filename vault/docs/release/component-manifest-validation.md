# Component Manifest Release Validation

## Verified beta publication

What: The conservative component manifest MVP shipped in
[0.12.0-beta.1](https://github.com/getmatedev/mate/releases/tag/v0.12.0-beta.1)
on 2027-01-01 at 09:09:46Z after [#159](https://github.com/getmatedev/mate/pull/159)
merged into beta.

Why: Normal promotion requires public-package, native/WASM and provenance evidence
independent of workspace builds. The maintainer approved normal promotion after
the exact beta consumer and platform checks passed.

Where: Beta release/tag source `ae5338f3b554f3187adbc660129b9a3a3c3da623`;
native-beta publisher [53116914559](https://github.com/getmatedev/mate/actions/runs/53116914559),
attempt 1. All six packages were verified at `beta=0.12.0-beta.1`, while
`latest=0.11.0`: `@getmate/mate`, `@getmate/compiler`, `@getmate/tree-sitter-mate`,
`@getmate/vite-plugin`, `@getmate/highlighter` and `@getmate/playground`.
Their internal Mate dependencies use the same exact beta version.

Source package versions retain their development values under the release-source
policy. The tag, release inventory and registry artifacts establish publication.

| Stage | Evidence | Result |
| --- | --- | --- |
| Beta-push Tests | [53116337747](https://github.com/getmatedev/mate/actions/runs/53116337747) | Passed |
| Automatic dispatcher | [53116896211](https://github.com/getmatedev/mate/actions/runs/53116896211) | Passed |
| Native-beta publication | [53116914559](https://github.com/getmatedev/mate/actions/runs/53116914559), attempt 1 | Passed |
| Exact-version public-install matrix | [53117855085](https://github.com/getmatedev/mate/actions/runs/53117855085), attempt 1 | Passed |

## Isolated public consumer

The consumer passed in 38.2 seconds with separate caches/home directory and module
paths verified outside the workspace graph. It used the six registry packages and
checked:

- Equal schema-1 JSON from `mate manifest`, `matec --manifest`, the compiler API
  and its `@getmate/mate` re-export.
- Public/private boundaries, source defaults with conservative hints, unknown
  requiredness/emitted events, deterministic output and UTF-16 ranges.
- Non-execution of source functions/getters and unresolved imports.
- JSON-only stdout, optional output files, file preservation after invalid source,
  NUL guards and reuse of the compiler after diagnostics.
- Both JS APIs in real browsers through Vite development and production build/preview,
  with error recovery and zero browser errors.
- Existing props, shadow modes, snippets, canonical starter and HMR behavior.

`npm audit signatures --json --include-attestations` verified 21 entries, with zero
invalid/missing entries. All six Mate SLSA attestations match `refs/heads/beta`,
`workflow_dispatch`, `release.yml`, source `ae5338f`, the registry digests and
`53116914559/attempts/1`.

The exact-version matrix verified archive checksums/execution and public CLI
create/dev/HMR/build/preview on Darwin ARM64, Linux x64 GNU and Windows x64 MSVC.
The canonical starter remains 0.1.1, revision
`95d69afd7232b5a94667f1166ba2d36f9d3edc3c`.

Raw evidence is retained in `.release-validation/manifest-0.12.0-beta.1/` and
`.release-validation/ci-53117855085/`. The inherited `props-shadow-proof.json`
contains a dedicated `manifest` section. The public completion record is on
[#159](https://github.com/getmatedev/mate/pull/159#issuecomment-8277848193).

Learned: npm propagation was incremental; all six exact versions must resolve
before starting a fresh consumer. The temporary Playwright harness needed its
frozen-lockfile dependencies restored; no product fix or publisher retry was needed.

## Verified normal publication

Preparation [#160](https://github.com/getmatedev/mate/pull/160) merged to beta at
`5260f7fb054ebf6aec38438d096e4eebb9023d84`. Its beta-push Tests
[53120015580](https://github.com/getmatedev/mate/actions/runs/53120015580) passed;
the native-beta plan [53120509392](https://github.com/getmatedev/mate/actions/runs/53120509392)
found no candidate and skipped builds/publication.

Promotion [#161](https://github.com/getmatedev/mate/pull/161) merged beta into main
at `f6fa88ff23ea4cdf090dfb664095f8a266e8caff` after its full source checks and
beta-only guard passed. Native-main published
[0.12.0](https://github.com/getmatedev/mate/releases/tag/v0.12.0) on 2027-01-01 at
09:53:39Z. The normal tag points to that exact tested source; #158 is closed.

| Stage | Evidence | Result |
| --- | --- | --- |
| Main-push Tests | [53120980142](https://github.com/getmatedev/mate/actions/runs/53120980142) | Passed |
| Automatic dispatcher | [53121573667](https://github.com/getmatedev/mate/actions/runs/53121573667) | Passed |
| Native-main publication | [53121584094](https://github.com/getmatedev/mate/actions/runs/53121584094), attempt 1 | Passed |
| Exact-version public-install matrix | [53122249423](https://github.com/getmatedev/mate/actions/runs/53122249423), attempt 1 | Passed |

All six package versions and internal dependencies were verified at `latest=0.12.0`,
with `beta=0.12.0-beta.1` retained. The isolated normal consumer passed in 37.3 seconds
and repeated manifest CLI/native/WASM/facade parity, browser development/production
use, non-execution, Unicode, error recovery and output preservation. Props, shadow
modes, snippets, starter and HMR regressions also passed with zero browser errors.

Signature auditing verified 21 entries with zero invalid/missing entries. All six
Mate attestations match `refs/heads/main`, `workflow_dispatch`, `release.yml`,
source `f6fa88f`, registry digests and `53121584094/attempts/1`.

The exact normal-version matrix passed on Darwin ARM64, Linux x64 GNU and Windows
x64 MSVC. Downloaded reports verify archive checksums/execution and public
create/dev/HMR/build/preview. The starter remains version 0.1.1 at the revision above.

Learned: registry metadata and tarball availability are distinct readiness checks.
The first normal consumer failed because the playground 0.12.0 tarball returned
404 even after metadata resolved. The harness now downloads all six tarballs before
starting a fresh consumer; the subsequent run passed without product or publisher
changes. The initial failure is retained alongside the successful evidence.

Raw records: `.release-validation/manifest-0.12.0/verified/` (successful consumer,
signatures and browser report), its parent (initial attempt, inventory, checksums
and summary), and `.release-validation/ci-53122249423/` (platform reports).
Preparation and completed delivery are tracked in
[[features/020-manifest-stable-promotion/checklist]].

Related: [[features/019-component-manifest/checklist]], [[features/020-manifest-stable-promotion/checklist]], [[docs/language/component-manifest]], [[docs/release/stable-publication]].
