# ComponentGraph Delivery Validation

Implementation: [#184](https://github.com/getmatedev/mate/issues/184).
Status: normal 0.17.0, graph-enabled platform checks and website #29/v1.8.0
production adoption are verified.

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

## Verified beta and main promotion

Core [#185](https://github.com/getmatedev/mate/pull/185) passed Tests `53236275278`
and merged to beta as `5e58ed8b10a324b6ec4770315b54990e0f4388fd`. Beta push Tests
`53236897381` passed, followed by dispatcher `53237553016` and native publisher
[53237575037, attempt 1](https://github.com/getmatedev/mate/actions/runs/53237575037/attempts/1).

Beta **0.17.0-beta.1** was published at 2027-01-02T02:49:28Z. Its tag matches the
beta source, and all six registry entries/tarballs were ready at 02:51:52Z. The
isolated public consumer passed in **46.9s**: native-launcher/facade/Node graph
equality, independent fingerprints, errors/recovery/no writes and both package
APIs in dev and production-preview browsers. Prior props/shadow/snippet/manifest/
check/editor/project/starter checks also pass. All six attestations match source,
branch, run/attempt and digest; 21 signatures verified with zero invalid/missing.

[Promotion #186](https://github.com/getmatedev/mate/pull/186) passed Tests
`53237013923` and guard `53237013911`. After the beta evidence was verified, it
merged at 02:54:42Z as main `2414b28b510dee6671c7761c7c8ec5daa81a9073`.
Main push Tests `53238599321` passed in attempt 1.

## Verified normal publication and platforms

Dispatcher `53239272463` started native-main publisher
[53239288389, attempt 1](https://github.com/getmatedev/mate/actions/runs/53239288389/attempts/1).
Normal **0.17.0** was published at 2027-01-02T03:06:33Z; its tag matches main source
`2414b28b510dee6671c7761c7c8ec5daa81a9073`. All six package metadata and tarballs
were ready at 03:09:10Z. The isolated normal consumer passed in **48.5s**, including
graph native/facade/Node/browser dev+preview and all prior regressions. All six
attestations match source/ref/run/digest; 21 verified signatures, zero invalid/missing.

Exact-version [matrix 53240118277](https://github.com/getmatedev/mate/actions/runs/53240118277)
passed with **public_version=0.17.0, component_graph=true, project_check=true**.
Downloaded reports for Darwin ARM64, Linux x64 GNU and Windows x64 MSVC each have
passing `componentGraph.native`, `.facade` and `.browser` sections, along with the
project probes, anonymous artifact/checksum execution and starter dev/HMR/build checks.
The common graph fixture has 16 nodes, 10 edges and identical fingerprints on every
target. Facade/API comparisons retain exact diagnostics and seven browser snapshots.

## Website integration and production verification

Guide commit `369d48c` on `feature/component-graph-guide` starts at website main
`c287023`. `/docs/graph` uses shared `src/examples/graph.mjs` sources, actual
build-time graph JSON/edge tables and native/WASM parity tests. The new tests
first failed on 0.16.0's missing graph API. With public beta 0.17.0-beta.1, all
**11 example tests and 24 browser/mobile cases pass (17.7s)**. Normal adoption
commit `7de6361` pins 0.17.0; all 11 examples, frozen install and 24 production-preview
browser cases pass again (17.1s).

[Website #29](https://github.com/getmatedev/website/pull/29) merged at 03:16:15Z as
`0933c5fae5d522cdabe0a9260edc8f6f4a88e31a`, also tag **v1.8.0**. PR CI
[53240307612](https://github.com/getmatedev/website/actions/runs/53240307612), main CI
[53240853425](https://github.com/getmatedev/website/actions/runs/53240853425) and Release
[53240853483](https://github.com/getmatedev/website/actions/runs/53240853483) pass,
including production-preview and Docker browser checks.

A fresh cache-busted request at **03:17:11Z** confirmed `/docs/graph` and
**Available in Mate 0.17.0**. `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run
test:e2e` passed **all 24 production scenarios in 18.1s**: exact graph/source/error
JSON, keyboard disclosure, mobile navigation/layout and existing Playground,
diagnostics, snippets, manifest and preview behavior. No manual hosting intervention
was needed for this delivery.

Public guide: https://getmate.dev/docs/graph. Implementation delivery is complete;
research #90/#86/#87 remains open for separately scoped work.

## Retained evidence

- `.release-validation/component-graph-0.17.0-beta.1/` and `component-graph-0.17.0/`:
  consumer logs, signature/provenance reports, browser evidence and normal inventory.
- `.release-validation/ci-53240118277/`: actual graph-enabled platform reports.
- `.release-validation/component-graph-delivery/`: local logs, registry readiness,
  production readiness and delivery summary.

Related: [[features/025-component-graph/checklist]], [[docs/tooling/component-graph]], [[docs/language/mate-spec/known-gaps]], [[docs/release/project-check-validation]], [[docs/release/stable-publication]].
