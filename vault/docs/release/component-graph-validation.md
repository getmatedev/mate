# ComponentGraph Delivery Validation

Implementation: [#184](https://github.com/getmatedev/mate/issues/184).
Status: local candidate verified; public publication/platform and website checks pending.

## Local evidence

Baseline: main `ba65fd3`, public 0.16.0. Contract `7aa2eca`, native graph `0933252`,
CLI and JS/WASM interfaces `1cd786c`. The checker returns its validated tree internally,
so graph projection reuses validation/source facts without duplicate parsing.
Check/manifest/analyze schemas and language rules retain their existing contracts.

| Command | Result |
| --- | --- |
| `CARGO_PROFILE_DEV_DEBUG=0 CARGO_PROFILE_TEST_DEBUG=0 CARGO_INCREMENTAL=0 cargo test --manifest-path packages/compiler/dev/Cargo.toml` | 79 tests pass locally |
| `CI=1 CARGO_INCREMENTAL=0 bun run setup -- --yes` | Native/WASM and dependent assets regenerated |
| `node --test packages/compiler/test/runtime-api.test.js` | 13 tests pass, including the shared public graph probe against native and isolated facade, with WASM parity |
| `bun run --filter @getmate/mate test` | 43 tests pass |
| `bun run test:ci` | 37 Jest tests, 12 snapshots, 16 Storybook scenarios pass |
| `bun run --filter @getmate/tree-sitter-mate test` | 9 tests pass |
| `bun run --filter @getmate/highlighter test` | 2 tests pass |
| `bun run --filter @getmate/highlighter mate:capture:verify` | All 54 Node/browser captures match |
| `bun run --filter @getmate/playground test` | 15 tests pass |
| `bun run --filter @getmate/jest-transformer test` | 2 tests pass |
| `bun run --filter @getmate/vite-plugin test` | 19 tests pass |
| `bun run --filter tests test:playwright` | 30 scenarios pass (20.7s), including graph, editor diagnostics and mobile regressions |
| `bun run --filter vscode-mate test` | 13 tests pass |
| `bun run --filter vscode-mate test:host` with installed 1.132.0 and `VSCODE_VERSION=1.82.0` | Both supported hosts pass |
| `bun run --filter vscode-mate package` | Actual VSIX isolated runtime verification passes |
| `bun run test:ci-policy` | 8 tests pass |
| `bun run test:release` | 38 tests pass |
| `bun scripts/release/smoke-test-artifact-packaging.ts` | Artifact packaging contract passes |
| `bun test tests/public-install/helpers.test.js` | 4 tests pass |

The initial native/API/assembly tests failed before their respective interfaces
existed. The shared public probe first failed on its missing module; after implementation,
the actual native and isolated facade probes pass. Node's standard crypto API
independently verifies source and ordered graph fingerprints. Tests cover scopes,
shadowing, imports, optional render targets, UTF-16/CRLF, empty graphs, exact checker
failures, NUL-safe transport, allocation cleanup/recovery and preserved files.

CLI graph mode explicitly conflicts with `--exclude`: relying only on that option's
`requires=check` did not reject the conflicting mode in the regression test.
Local Cargo dev/test debug info and incremental compilation were disabled to fit
available disk. Existing Rust visitor warnings are unrelated to this feature.
Local native/editor/VSIX/pre-PR logs are retained under
`.release-validation/component-graph-delivery/`.

## CI and public verification contract

CI runs Cargo, `node --test packages/compiler/test/runtime-api.test.js`, Mate CLI,
Playwright, editor/VSIX and existing regression suites. The API suite exercises
`tests/public-install/graph-checks.js` against fresh native and isolated facade
entrypoints, comparing their reports with WASM and checking independent digests.

Manual Tests dispatch adds `component_graph` (default false). Enable it for the
exact published graph version, alongside `project_check`. It sets `MATE_VERIFY_GRAPH=1`
on all three targets and requires `componentGraph.native`, `.facade` and `.browser`
to pass. The harness copies the shared probe into its isolated directory; browser
checks compare both installed package APIs with Node/WASM. Historical 0.9.0
compatibility runs leave the new flag off; delivery verification must enable it.

## Remaining delivery evidence

Record protected beta/main PRs, exact tags/source/run/attempt, registry and tarball
readiness, isolated consumers/signatures/provenance and the graph-enabled platform
matrix before normal delivery is declared verified. Then record the compiler-verified
public guide, normal dependency adoption, website CI/release and deployed-site tests.
Keep research #90/#86/#87 open; close only implementation #184 after full verification.

Related: [[features/025-component-graph/checklist]], [[docs/tooling/component-graph]], [[docs/language/mate-spec/known-gaps]], [[docs/release/project-check-validation]], [[docs/release/stable-publication]].
