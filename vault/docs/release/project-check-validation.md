# Project Check Delivery Validation

Implementation: [#179](https://github.com/getmatedev/mate/issues/179).
Status: local candidate verified; protected integration and public delivery pending.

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

## Delivery

Pending: beta/normal source/tag/run identities, registry and provenance verification,
isolated published project probes, project-enabled three-platform reports, website
guide/adoption and production browser evidence. Local tests do not establish publication.

Related: [[features/024-project-check/checklist]], [[docs/tooling/project-check]], [[docs/language/mate-spec/known-gaps]], [[docs/release/editor-diagnostics-validation]].
