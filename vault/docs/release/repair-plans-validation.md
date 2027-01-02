# Repair Plans Delivery Validation

Implementation: [#194](https://github.com/getmatedev/mate/issues/194).
Status: local candidate verified; public publication/platform and website checks pending.

## Implementation and local evidence

Baseline: main `7d5506d`, public 0.18.0. Contract `eea79ca`, native plans `8f8c6cd`,
CLI/JS/WASM/guidance `36f43ac`. Existing validators retain owned readonly/arity/shadow
facts on their internal diagnostic; the shared checker preserves its public schema,
messages, ranges and order. Graphs and plans share exact UTF-8 source identity.

| Command | Result |
| --- | --- |
| `CARGO_PROFILE_DEV_DEBUG=0 CARGO_PROFILE_TEST_DEBUG=0 CARGO_INCREMENTAL=0 cargo test --manifest-path packages/compiler/dev/Cargo.toml` | 97 native tests pass |
| `CI=1 CARGO_INCREMENTAL=0 bun run setup -- --yes` | Native/WASM and dependent assets regenerated |
| `node --test packages/compiler/test/runtime-api.test.js` | 16 tests pass, including the shared public repair probe on native/facade with Node parity |
| `bun run --filter @getmate/mate test` | 45 tests pass |
| `bun run test:ci` | 37 Jest tests, 12 snapshots and 16 Storybook scenarios pass |
| `bun run --filter @getmate/tree-sitter-mate test` | 9 tests pass |
| `bun run --filter @getmate/highlighter test` | 2 tests pass |
| `bun run --filter @getmate/highlighter mate:capture:verify` | Node/browser captures match |
| `bun run --filter @getmate/playground test` | 15 tests pass |
| `bun run --filter @getmate/jest-transformer test` | 2 tests pass |
| `bun run --filter @getmate/vite-plugin test` | 19 tests pass |
| `bun run --filter tests test:playwright` | 32 scenarios pass (21.5s) |
| `bun run --filter vscode-mate test` | 13 tests pass |
| `bun run --filter vscode-mate package` | Actual VSIX isolated runtime verification passes |
| `bun run --filter vscode-mate test:host` with installed 1.132.0 and `VSCODE_VERSION=1.82.0` | Both supported hosts pass |
| `bun run test:ci-policy` | 9 tests pass |
| `bun run test:release` | 41 tests pass |
| `bun scripts/release/smoke-test-artifact-packaging.ts` | Artifact packaging contract passes |
| `bun test tests/public-install/helpers.test.js` | 4 tests pass |

Tests first failed on the missing native API, CLI/WASM/assembly methods and shared
public probe. Coverage includes typed facts even with unrelated human wording,
exact check parity/ordering, source hash, Unicode/CRLF ranges, scoped readonly names,
member writes, known/unknown/spread arity, shadow normalization/lookalikes, all four
planning states, NUL/input/read failures, cleanup/recovery, deterministic alternatives
and untouched source/output files. Manually corrected examples pass checking.

No language rules or automatic edits are added. Plan availability leaves invalid
source invalid and preserves exit 1; operational errors remain exit 2. Invalid source
still has no validated graph. Source/imports/config/defaults are not executed.

## CI and public verification

Native/API/CLI/browser/editor and release/package tests run in existing CI gates.
`tests/public-install/repair-checks.js` is also exercised by the real compiler API
suite. Public fixture HTML is prepared before Vite startup, retaining the previously
verified offline/HMR fixture fixes from bundled-skills delivery.

Manual Tests adds `repair_plans` (default false), mapping to `MATE_VERIFY_REPAIR_PLANS=1`.
Enable it with bundled_skills/component_graph/project_check for the exact public
version. Each advertised target must report passing `repairPlans.native`, `.facade`
and `.browser`: typed alternatives, exact native checker/API parity, independent
source hashes, statuses, exits 0/1/2, manual-example recovery and preserved files.
Historical 0.9.0 compatibility runs keep the new flag off.

The canonical diagnostics guide includes the repair schema/decisions. Existing
release stamping and native/WASM guidance parity gates verify its installed-version
identity before publication; canonical-source changes remain full CI build inputs.

## Remaining delivery evidence

Record protected beta/main PRs, exact source/tag/run/attempt, registry and tarball
readiness, isolated public consumers/signatures/provenance, the repair-enabled
platform matrix and website normal adoption/production verification. Close only
#194 after full delivery; research #90 stays open for checked-patch work.

Local logs and checkpoint: `.release-validation/repair-plans-delivery/`.

Related: [[features/027-repair-plans/checklist]], [[docs/tooling/repair-plans]], [[docs/tooling/static-check]], [[docs/language/mate-spec/known-gaps]], [[docs/release/bundled-skills-validation]], [[docs/release/stable-publication]].
