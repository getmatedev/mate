# Editor Diagnostics Delivery Validation

Implementation: [#174](https://github.com/getmatedev/mate/issues/174).
Status: normal 0.15.0, validated VSIX and website #27/v1.6.0 adoption verified.

## Local candidate

Baseline main: `2cb65e5`; contract `649efde`, VSCode `52f5afc`, Playground `60ed859`.
The compiler check/analysis/manifest schemas and validators are unchanged.

Verified on 2027-01-01 with Bun 1.3.13 and Node 22.22.0:

| Command | Result |
| --- | --- |
| `bun run --filter vscode-mate test` | 13 tests pass |
| `VSCODE_EXECUTABLE_PATH='/Applications/Visual Studio Code.app/Contents/MacOS/Code' bun run --filter vscode-mate test:host` | Installed 1.132.0 host passes |
| `VSCODE_VERSION=1.82.0 bun run --filter vscode-mate test:host` | Minimum supported host passes |
| `bun run --filter vscode-mate package` | Self-contained VSIX and extracted runtime verification pass |
| `bun run --filter @getmate/playground test` | 15 tests pass |
| `bun run --filter @getmate/playground build` | Production package build passes |
| `bun run --filter tests test:playwright` | All 29 scenarios pass |
| `bun run test:ci` | 37 Jest tests, 12 snapshots and 16 Storybook scenarios pass |
| `bun run --filter @getmate/tree-sitter-mate test` | Nine runtime tests pass after grammar regeneration |
| `bun run --filter @getmate/highlighter test` | Two tests pass |

The local VSIX has 18 entries and is approximately 364 KB. Isolated extraction
loads both analysis/checking without workspace dependencies, verifies Unicode spans
and recovery, and rejects bundled development directories. Its local SHA-256 is
`6d5944c5eaee7f4688769b16e1f90b028784dd924c520618fbc69fd79f6ec75b`.
Packaging timestamps may change this digest in CI. Marketplace publication is not
included in this delivery.

Host tests exercise coded errors, full UTF-16/CRLF spans, empty ranges, tolerant
completion/hover/definitions, unsaved imported contracts, immediate clearing and
other providers' independent diagnostics. Playground scenarios inspect actual Monaco
markers and exact keyboard selection, recovery/rapid edits/remounting and all four
views. Screenshots at 320/390/768px show the diagnostic and source navigation without
horizontal page overflow.

## CI coverage

`.github/workflows/tests.yml` runs the existing Playground unit, VSCode unit,
VSIX packaging (now including extracted-runtime verification), both editor-host
versions and full Playwright scripts after setup. New tests are discovered by those
scripts, alongside native/API, release-policy, grammar and regression gates.

## Verified publication

| Channel | Version | Immutable source/tag | Native publisher | Published (UTC) |
| --- | --- | --- | --- | --- |
| beta | 0.15.0-beta.1 | `053f6883fdb2daa52b9de9218b57e34955244dce` | [53203426555, attempt 1](https://github.com/getmatedev/mate/actions/runs/53203426555/attempts/1) | 2027-01-01T21:50:06Z |
| latest | 0.15.0 | `45a62d51049409bff99091edff7246ea418400a1` | [53206794036, attempt 1](https://github.com/getmatedev/mate/actions/runs/53206794036/attempts/1) | 2027-01-01T22:10:47Z |

[#175](https://github.com/getmatedev/mate/pull/175) integrated the feature to beta;
its PR checks passed in [53199885903](https://github.com/getmatedev/mate/actions/runs/53199885903).
Beta push [53201247324](https://github.com/getmatedev/mate/actions/runs/53201247324)
passed in attempt 2. Its first macOS job never acquired a hosted runner (runner ID 0,
capacity annotation), so only failed jobs were retried; no code/protection changed.
Dispatcher `53203413668` launched the native-beta publisher.

After the public beta consumer passed, protected promotion
[#176](https://github.com/getmatedev/mate/pull/176) merged to main. Main push
[53206054408](https://github.com/getmatedev/mate/actions/runs/53206054408) passed in
attempt 1 and dispatcher `53206777071` launched native-main publication. Tags match
the sources above; there are no release version commits to source manifests.

All six coordinated packages (`mate`, `compiler`, `tree-sitter-mate`, `vite-plugin`,
`highlighter`, `playground`) resolve latest=0.15.0 and beta=0.15.0-beta.1 with exact
internal pins. Metadata and tarballs were both checked before consumer installation.
Beta grammar metadata and then its tarball lagged publication; readiness completed
at 21:58:05Z. Normal readiness completed at 22:12:51Z.

## Public consumer and platform proof

Unchanged npm packages in fresh isolated applications passed in **55.0s (beta)**
and **51.2s (normal)**. Checks include:

- Actual public Playground markers/codes and full Unicode/CRLF source spans in
  development and production preview; keyboard selection/focus, 320px layout,
  immediate invalidation, recovery and remounting.
- Existing native/WASM/facade/browser check parity and first-failure semantics,
  NUL/empty ranges, CLI exit/output behavior and preserved source/generated files.
- Props/shadow/snippet ownership, reactive updates, manifest metadata, starter
  installation and HMR without reloading the document.
- Signature audit: 21 verified entries, zero invalid/missing. All six package
  attestations match the actual branch, workflow_dispatch event, source, publisher
  run/attempt and package digest; no provenance identities were rewritten.

The first normal local installation stopped with ENOSPC before exercising packages.
Only regenerable compiler/grammar Cargo targets were cleaned. The unchanged public
package set passed in a new isolated consumer, with the failed attempt retained.

Exact-version [matrix 53207582074](https://github.com/getmatedev/mate/actions/runs/53207582074)
passed in attempt 1 on Darwin ARM64, Linux x64 GNU and Windows x64 MSVC. Downloaded
reports confirm 0.15.0, anonymous native checksums/execution, coherent CLI packages,
canonical starter 0.1.1, dev/HMR and production build/preview behavior.

## Website and deployed verification

[Website #27](https://github.com/getmatedev/website/pull/27) adds `/docs/check`, shared
invalid/callback-fix examples, compiler-generated JSON and CLI/API/editor guidance.
Commit `0409fe6` validated the beta integration; `de309a7` pins normal 0.15.0.
Merged main and website tag **v1.6.0** both identify
`affad2d8dc4cb6e0f6bcc780ff80a91c67b3b5ad`.

- Eight compiler-backed examples pass. The invalid example returns
  `MATE_PROP_READONLY` with a full UTF-16 range; the callback fix checks and compiles.
- All 20 preview browser scenarios pass with beta (18.3s) and normal (16.9s).
- Final PR CI [53207987766](https://github.com/getmatedev/website/actions/runs/53207987766)
  passes production build/preview and Docker browser suites.
- Website Release [53208361228](https://github.com/getmatedev/website/actions/runs/53208361228)
  publishes v1.6.0 from the merged source.
- Post-main CI [53208361336](https://github.com/getmatedev/website/actions/runs/53208361336)
  passes, including the deployment image's browser suite.
- After Dokploy deployment, `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e`
  passes **all 20 scenarios in 17.4s**: displayed normal version, guide/report source,
  actual diagnostic selection/recovery, mobile layouts and existing interactive routes.

Public guide: https://getmate.dev/docs/check.

## Retained evidence

- `.release-validation/editor-diagnostics-0.15.0-beta.1/`: beta report/audit and public UI screenshots.
- `.release-validation/editor-diagnostics-0.15.0/`: initial normal install failure.
- `.release-validation/editor-diagnostics-0.15.0-retry/`: passing normal report, full log,
  audit, UI screenshots, release inventory and checksums.
- `.release-validation/ci-53207582074/`: downloaded three-platform reports.
- `.release-validation/editor-diagnostics-delivery/SUMMARY.md`: delivery index.

The inherited `props-shadow-proof.json` filename includes dedicated `check` and
`editorDiagnostics` sections. VSIX evidence is separate from npm and Marketplace.

Related: [[docs/tooling/editor-diagnostics]], [[features/023-editor-diagnostics/checklist]], [[docs/release/static-check-validation]], [[docs/release/stable-publication]], [[docs/language/mate-spec/known-gaps]], [[docs/release/project-check-validation]].
