# Project Check Delivery Validation

Implementation: [#179](https://github.com/getmatedev/mate/issues/179).
Status: normal 0.16.0, project-enabled platform checks and website #28/v1.7.0
production adoption are verified.

## Local evidence

Baseline: main `425b70e`, public 0.15.0. Contract `0b2a137`, native project checking
`c3e9b42`, CLI/facade integration `efd0e72`.

The source checker and JS/WASM schema remain unchanged. Native project reports nest
single-file results with root-relative paths and add discovery diagnostics. There
are no new language/type checks or executable project-config/import resolution.

| Command | Result |
| --- | --- |
| `CARGO_PROFILE_DEV_DEBUG=0 CARGO_PROFILE_TEST_DEBUG=0 CARGO_INCREMENTAL=0 cargo test --manifest-path packages/compiler/dev/Cargo.toml` | 67 tests pass locally |
| `CARGO_INCREMENTAL=0 bun run setup -- --yes` | Grammar, native/WASM, Playground and editor assets regenerated |
| `node --test packages/compiler/test/runtime-api.test.js` | 11 tests pass, including actual native/facade project reports and WASM per-file parity |
| `bun run --filter @getmate/mate test` | 42 tests pass |
| `bun run test:ci` | 37 Jest tests, 12 snapshots, 16 Storybook scenarios pass |
| `bun run --filter @getmate/tree-sitter-mate test` | 9 tests pass |
| `bun run --filter @getmate/highlighter test` | 2 tests pass |
| `bun run --filter @getmate/playground test` | 15 tests pass |
| `bun run --filter tests test:playwright` | All 29 scenarios pass (20.5s) |
| `bun run --filter vscode-mate test` | 13 tests pass |
| `bun run --filter vscode-mate test:host` with installed 1.132.0 and `VSCODE_VERSION=1.82.0` | Both supported hosts pass |
| `bun run --filter vscode-mate package` | Actual VSIX isolated runtime verification passes |
| `bun run test:ci-policy` | 8 tests pass |
| `bun run test:release` | 38 tests pass on the unchanged serial rerun |
| `bun test tests/public-install/helpers.test.js` | 4 tests pass |

Local dev/test debug info and incremental compilation were disabled to fit available
disk; CI uses ordinary profiles. Regenerable dev artifacts were cleaned after native
tests before setup. APFS rejects invalid UTF-8 filenames at creation, so a pure Unix
test validates path conversion locally and Linux CI exercises the real filesystem case.

Two existing release-plan tests reached Bun's 5-second timeout during concurrent
validation. The unchanged serial run passed all 38 tests; no timeout or assertion
was weakened. Existing Rust visitor warnings are unrelated to project checking.

The regenerated VSIX has 18 entries (~364.8 KB); its local SHA-256 is
`ecd037562f27093886b4a92f2509b43c130f9ec38645495843ed6e554b4a1b21`.

## CI/public verification contract

Existing CI runs Cargo, compiler API, CLI, editor and complete browser tests. The
compiler API suite also runs `tests/public-install/project-checks.js` against actual
native-launcher and isolated-facade entrypoints, comparing file results with WASM.

Manual Tests dispatch has an explicit `project_check` boolean. With it enabled,
every public native target must run that same probe against both the anonymous
downloaded compiler and the npm-installed Node facade. The harness copies the probe
into its isolated workspace; target reports record `projectCheck.native` and
`projectCheck.facade`. Keeping the flag off preserves the historical 0.9.0 baseline,
but delivery verification for this feature must explicitly enable it.

## Verified publication and public packages

| Channel | Version | Source/tag | Native publisher | Published (UTC) |
| --- | --- | --- | --- | --- |
| beta | 0.16.0-beta.1 | `02b65c288332f2b619980d830469bb7be1ab8d28` | [53219548561, attempt 1](https://github.com/getmatedev/mate/actions/runs/53219548561/attempts/1) | 2027-01-02T00:01:34Z |
| latest | 0.16.0 | `c8daf7a8b5df8d4b7c293a3d4f4941d5d4a6ccdf` | [53221320402, attempt 1](https://github.com/getmatedev/mate/actions/runs/53221320402/attempts/1) | 2027-01-02T00:17:19Z |

Core [#180](https://github.com/getmatedev/mate/pull/180) and promotion
[#181](https://github.com/getmatedev/mate/pull/181) merged through protected checks.
Main push Tests `53220660082` passed in attempt 1. Beta push Tests `53216195550`
passed in attempt 2: in attempt 1 the editor tests reported success/exit 0, but the
runner process remained alive. The stuck run required forced cancellation after an
ordinary cancellation did not stop its always() job; only the cancelled job was
retried, with unchanged source and all validations enabled.

Registry metadata and all tarballs were ready at 00:03:53Z (beta) and 00:22:32Z
(normal). Isolated public consumers passed in **36.9s / 35.7s**, including project
native-launcher/facade probes, WASM per-file parity and previous props/snippets,
manifest, editor, starter and HMR regressions. All six package attestations match
the actual source/ref/run/digest. Signature audit: 21 verified, zero invalid/missing.

Exact-version [matrix 53222347185](https://github.com/getmatedev/mate/actions/runs/53222347185)
passed in attempt 1 with **public_version=0.16.0 and project_check=true**. Downloaded
Darwin ARM64, Linux x64 GNU and Windows x64 MSVC reports each contain passing
`projectCheck.native` and `projectCheck.facade`: paths, Unicode ranges, exits 0/1/2,
exclusions/empty selection and preserved files, alongside native downloads and the
canonical starter dev/HMR/production checks.

## Website integration and production verification

[Website #28](https://github.com/getmatedev/website/pull/28) merged as
`c2870238c74d0f6b44f23640f2ce7e6852515dac`, also tag **v1.7.0**. Guide commit `1837b91`
and normal adoption `d79c0d0` pin 0.16.0 and extend `/docs/check#project-check`.
Nine example tests include actual native CLI equality with the documented project
report. Twenty browser scenarios pass with beta (15.0s) and normal (15.8s), including
mobile navigation and existing diagnostics/preview behavior.

Final PR CI [53222836477](https://github.com/getmatedev/website/actions/runs/53222836477),
main CI [53223313380](https://github.com/getmatedev/website/actions/runs/53223313380)
and Release [53223313407](https://github.com/getmatedev/website/actions/runs/53223313407)
passed, including production-preview and Docker browser suites.

Production initially continued serving 0.15.0 without the project section after
the merge. With no Dokploy control connection and no repository webhook/deployment
record available to retry, the maintainer relaunched the deployment. Initial polls
still returned the old site; after the maintainer confirmed completion, a fresh
cache-busted request confirmed **Available in Mate 0.16.0** and the project section.
Hosting logs were not available, so no underlying deployment root cause is claimed.

`PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e` then passed **all 20
production scenarios in 13.4s**, covering the project JSON/guide, displayed normal
version, native-verified shared examples, mobile directory navigation and existing
diagnostic selection/recovery/preview behavior. The deployment delay is resolved.

Public guide: https://getmate.dev/docs/check#project-check.

## Retained evidence

- `.release-validation/project-check-0.16.0-beta.1/` and `project-check-0.16.0/`:
  consumer logs, report/audit, UI screenshots and normal release inventory/checksums.
- `.release-validation/ci-53222347185/`: actual project-enabled platform reports.
- `.release-validation/project-check-delivery/SUMMARY.md`: current delivery state.

Related: [[features/024-project-check/checklist]], [[docs/tooling/project-check]], [[docs/language/mate-spec/known-gaps]], [[docs/release/editor-diagnostics-validation]], [[docs/release/stable-publication]].
