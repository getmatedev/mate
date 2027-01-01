# Editor Diagnostics Delivery Validation

Implementation: [#174](https://github.com/getmatedev/mate/issues/174).
Status: local candidate verified; protected publication and website delivery pending.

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

## Public delivery

Pending: beta/normal package versions, immutable release source/run/tag identities,
isolated public consumer and exact-version platform evidence, website dependency
adoption/guide commit and deployed production verification. Local checks above are
not evidence that a published package or live website contains this integration.

Related: [[docs/tooling/editor-diagnostics]], [[features/023-editor-diagnostics/checklist]], [[docs/release/static-check-validation]].
