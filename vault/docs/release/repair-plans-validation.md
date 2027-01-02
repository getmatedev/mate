# Repair Plans Delivery Validation

Implementation: [#194](https://github.com/getmatedev/mate/issues/194).
Status: normal 0.19.0, repair-enabled platform checks and website #31/v1.10.0
production adoption are verified.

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

## Verified beta and promotion

Core [#195](https://github.com/getmatedev/mate/pull/195) passed Tests `53292203839`
and merged at 2027-01-02T11:47:29Z as beta
`a38383b38ef18636a95f48c40ace6f0ac13b1235`. Beta push Tests `53292994501` passed,
followed by dispatcher `53294100995` and native publisher
[53294118685, attempt 1](https://github.com/getmatedev/mate/actions/runs/53294118685/attempts/1).

Beta **0.19.0-beta.1** was published at **12:02:59Z**, with matching source/tag;
native/WASM guidance parity passed at 12:01:58Z. All six metadata entries and
tarballs were ready at 12:05:38Z. The isolated consumer passed in **49.3s**, including
repair native/facade/Node/browser dev+preview, all previous probes and guidance.
All six source/ref/run/digest attestations match; 21 verified signatures, zero
invalid/missing. Its first local launch stopped before tests on an incomplete
retained Playwright install; a frozen-lockfile install restored the same tool versions,
and unchanged public-package assertions passed.

[Promotion #196](https://github.com/getmatedev/mate/pull/196) passed Tests
`53293067840` and guard `53293067905`. After beta verification, it merged at
**12:10:16Z** as main `e83414a44063471036cc8ecedd915512b630b90f`.
Main push Tests `53295406960` passed in attempt 2. Attempt 1's Darwin job was
cancelled before receiving a runner or executing any step; GitHub annotated hosted
macOS ARM capacity exhaustion. Only that job was retried, with source and validation
settings unchanged. This was runner acquisition, not a compiler/test failure.

## Verified normal publication and platforms

Dispatcher `53297270925` started native-main publisher
[53297287079, attempt 1](https://github.com/getmatedev/mate/actions/runs/53297287079/attempts/1).
Normal **0.19.0** was published at **2027-01-02T12:35:19Z**, matching source/tag
`e83414a44063471036cc8ecedd915512b630b90f`. Native/WASM guidance parity passed at
12:34:27Z. All six metadata entries and tarballs were ready at 12:37:34Z.
The isolated normal consumer passed in **58.3s**, including repair decisions and all
prior probes. All six source/ref/run/digest attestations match; 21 verified signatures,
zero invalid/missing.

Exact-version [matrix 53298480183](https://github.com/getmatedev/mate/actions/runs/53298480183)
passed in attempt 1 with **public_version=0.19.0** and **repair_plans, bundled_skills,
component_graph, project_check all true**. Downloaded Darwin ARM64, Linux x64 GNU and
Windows x64 MSVC reports each contain passing `repairPlans.native`, `.facade` and
`.browser`: typed facts/alternatives, exact checker parity, independent source hashes,
all states/exits and unchanged files. Both browser package APIs match Node across
nine source/recovery snapshots. Prior native/download/starter/HMR checks also pass.

## Website integration and production verification

Guide commit `90acebd` on `feature/repair-plans-guide` starts at website main
`5db955e`. `/docs/repair-plans` renders actual reports and alternatives for three
shared examples, labels explicit manual choices, and separately validates corrected
source. New tests first failed on 0.18.0's missing API/flag. Public beta validation
passes **15 example/native tests and 32 browser/mobile scenarios (18.8s)**.
Normal adoption `7f4268e` pins 0.19.0; all 15 examples, frozen install and 32 browser
cases pass again (18.3s).

[Website #31](https://github.com/getmatedev/website/pull/31) merged at **12:48:04Z**
as `fbab390c4287ed710e46c884f09214b0cfd17090`, also tag **v1.10.0**. PR CI
[53298757590](https://github.com/getmatedev/website/actions/runs/53298757590), main CI
[53299530602](https://github.com/getmatedev/website/actions/runs/53299530602) and Release
[53299530549](https://github.com/getmatedev/website/actions/runs/53299530549) passed,
including production-preview and Docker browser suites.

A fresh cache-busted request at **12:49:07Z** confirmed `/docs/repair-plans` and
**Available in Mate 0.19.0**. `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run
test:e2e` passed **all 32 production scenarios in 18.0s**, covering exact report JSON,
typed alternatives, explicit manual examples, unsupported states, keyboard/mobile
reading and existing guide/Playground regressions. No manual hosting intervention
was needed for this delivery.

Public guide: https://getmate.dev/docs/repair-plans. Implementation delivery is verified;
research #90 remains open for separately scoped checked-patch work.

## Retained evidence

- `.release-validation/repair-plans-delivery/`: local gates, publication/registry
  readiness, runner-acquisition and local harness recovery records, production readiness.
- `.release-validation/repair-plans-0.19.0-beta.1/` and `repair-plans-0.19.0/`:
  isolated consumers, signatures/provenance, browser evidence and normal inventory.
- `.release-validation/ci-53298480183/`: actual repair-enabled platform reports.

Related: [[features/027-repair-plans/checklist]], [[docs/tooling/repair-plans]], [[docs/tooling/static-check]], [[docs/language/mate-spec/known-gaps]], [[docs/release/bundled-skills-validation]], [[docs/release/stable-publication]].
