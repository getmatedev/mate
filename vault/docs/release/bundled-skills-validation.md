# Compiler-bundled Skills Delivery Validation

Implementation: [#189](https://github.com/getmatedev/mate/issues/189).
Status: normal 0.18.0, skills-enabled platform checks and website #30/v1.9.0
production adoption are verified.

## Local implementation and evidence

Baseline: main `cbe0097`, public 0.17.0. Contract `47accb6`, native bundle `bc07e16`,
CLI/JS/WASM `05244d0`, release/CI/public verification `12af35b`.

`src/skills.json` selects canonical source sections. The pure build-time projection
normalizes line endings, rejects missing/ambiguous boundaries and allowed-path/ID
violations, and embeds complete guidance into native/WASM artifacts. Existing
language/check/graph behavior is retained. Local builds use explicit development
metadata; release builders receive the preflight version before compilation.

| Command | Result |
| --- | --- |
| `CARGO_PROFILE_DEV_DEBUG=0 CARGO_PROFILE_TEST_DEBUG=0 CARGO_INCREMENTAL=0 cargo test --manifest-path packages/compiler/dev/Cargo.toml` | 85 native tests pass |
| `CI=1 CARGO_INCREMENTAL=0 bun run setup -- --yes` | Native/WASM and dependent assets regenerated |
| `node --test packages/compiler/test/runtime-api.test.js` | 14 tests pass, including shared native/facade public guidance probes |
| `bun run --filter @getmate/mate test` | 44 tests pass |
| `bun run test:ci` | 37 Jest tests, 12 snapshots and 16 Storybook scenarios pass |
| `bun run --filter @getmate/tree-sitter-mate test` | 9 tests pass |
| `bun run --filter @getmate/highlighter test` | 2 tests pass |
| `bun run --filter @getmate/highlighter mate:capture:verify` | Node/browser captures match |
| `bun run --filter @getmate/playground test` | 15 tests pass |
| `bun run --filter @getmate/jest-transformer test` | 2 tests pass |
| `bun run --filter @getmate/vite-plugin test` | 19 tests pass |
| `bun run --filter tests test:playwright` | 31 scenarios pass (20.9s), including actual offline browser guidance |
| `bun run --filter vscode-mate test` | 13 tests pass |
| `bun run --filter vscode-mate package` | Actual VSIX isolated runtime verification passes |
| `bun run --filter vscode-mate test:host` with installed 1.132.0 and `VSCODE_VERSION=1.82.0` | Both supported hosts pass |
| `bun run test:ci-policy` | 9 tests pass, including a checkout without installed dependencies |
| `bun run test:release` | 41 tests pass |
| `bun scripts/release/smoke-test-artifact-packaging.ts` | Artifact packaging contract passes |
| `bun test tests/public-install/helpers.test.js` | 4 tests pass |

The initial native/API/CLI/assembly and shared-probe tests failed before implementation.
Guidance example checking caught a preexisting two-root template example; canonical
examples now have one root and pass both real checking and compilation. Pre-manifest
wording in the props spec was updated to match implemented conservative metadata.

All current diagnostic codes are checked against the embedded guide. Native and
WASM content matches complete canonical sections; unknown/NUL IDs, cleanup, mutation
isolation, CLI mode conflicts, source preservation and runtime version override
resistance are verified. Browser tests retrieve guides after network access is disabled.

## Version and release boundary

`verify-bundled-skills.mjs` rejected the actual local artifacts because they were
development builds. A local rebuild with fixture `MATE_RELEASE_VERSION=0.0.0-beta.999`
then passed actual native/WASM version/content verification. A subsequent full setup
restored and verified development 0.9.0-beta.5 artifacts. No synthetic release was
published. Policy tests reject mismatched versions, development flags, missing/empty
guides and divergent content, and verify workflow gate order and builder metadata.

Canonical Markdown paths selected by the compiler catalog now require full CI.
The first full policy run exposed the standalone fixture's missing catalog; it now
copies that source JSON while still installing no dependencies. Ordinary release
records and unrelated allowlisted Markdown retain lightweight validation.

## CI and public verification contract

CI runs native tests, compiler API tests, CLI, release-policy, browser and editor/VSIX
gates. The API suite executes `tests/public-install/skills-checks.js` against the
fresh native launcher and isolated facade, comparing full reports with Node/WASM.

Manual Tests dispatch adds `bundled_skills` (default false), mapping to
`MATE_VERIFY_SKILLS=1`. Enable it alongside `component_graph` and `project_check` for
the exact published version. Every supported platform must report passed
`bundledSkills.native`, `.facade` and `.browser`: correct version, development=false,
all guides, offline behavior, recovery, mode rejection and preserved files.
Historical 0.9.0 compatibility runs keep the new flag off.

## Verified beta and main promotion

Core [#190](https://github.com/getmatedev/mate/pull/190) passed Tests `53251095996`
and merged at 2027-01-02T05:03:40Z as beta
`da0b2799860f6469ca035e7d79adcff3fb2ef4da`. Beta push Tests `53251733914` passed,
followed by dispatcher `53252301640` and native publisher
[53252317762, attempt 1](https://github.com/getmatedev/mate/actions/runs/53252317762/attempts/1).

Beta **0.18.0-beta.1** was published at **05:13:17Z**, with matching source/tag.
The actual native/WASM guidance gate accepted that exact version at 05:12:19Z.
All six metadata entries and tarballs were ready at 05:14:58Z. The isolated public
consumer passed in **51.4s**, including complete native/facade/Node guidance equality,
version/development=false, invalid-ID recovery, no writes, runtime-override resistance
and offline browser dev/production-preview checks for both package APIs. All prior
consumer regressions pass. Six source/ref/run/digest attestations match; 21 verified
signatures, zero invalid/missing. Guide UTF-8 lengths match across runtimes:
12,438 (language), 10,486 (diagnostics) and 4,880 (graph) bytes.

[Promotion #191](https://github.com/getmatedev/mate/pull/191) passed Tests
`53251822230` and guard `53251822199`. After beta verification, it merged at
**05:17:58Z** as main `d7a91cdab2dbe073cbd919ed2b34ed99c141305f`.
Main push Tests `53253200677` passed.

## Normal publication and platform verification

Dispatcher `53253838222` started native-main publisher
[53253850162, attempt 1](https://github.com/getmatedev/mate/actions/runs/53253850162/attempts/1).
Its native/WASM guidance gate matched **0.18.0** at 05:28:17Z, and publication
completed at **2027-01-02T05:29:14Z**. Source/tag matches
`d7a91cdab2dbe073cbd919ed2b34ed99c141305f`. All six metadata entries and tarballs
were available at 05:31:53Z. The normal isolated consumer passed in **42.2s** with
guidance and all prior probes; all six source/ref/run/digest attestations matched,
with 21 verified signatures and zero invalid/missing.

Initial exact-version matrix `53254638630` enabled bundled_skills, component_graph
and project_check. Linux/Windows passed; Darwin native/facade guidance also passed,
but the offline browser check failed while fetching WASM. Logs showed Vite reloading
the newly created skills HTML entry after runtime initialization and offline activation.

Follow-up `8090186` moves all inspection-entry creation before Vite startup, removing
that file-watcher reload race. Every existing assertion and the real offline check
remain enabled. Two fresh local public installations pass in **15.5s and 9.9s**.
The complete [exact-version matrix 53255637856](https://github.com/getmatedev/mate/actions/runs/53255637856)
passed on fixed source `8090186fab666185fac3eb82cef7ed36ccf5fa0f`, with
**public_version=0.18.0, bundled_skills=true, component_graph=true, project_check=true**.
All downloaded Darwin ARM64, Linux x64 GNU and Windows x64 MSVC reports contain
passed native/facade/offline-browser guidance, version 0.18.0, development=false,
matching guide lengths and successful previous probes. All core regression checks
also passed. This fixes test setup; no runtime package change or new version is needed.

### Final CI fixture follow-ups

PR #192 run `53256867109` passed native/API/editor checks and 30 browser cases, but
the preexisting nested-app HMR test observed invalid/empty source during its async
truncate/write. Commit `11c7f02` publishes complete editor-style replacements with
same-directory temporary files and rename, including restoration. Twenty focused
HMR repetitions pass (9.5s), followed by all 31 browser cases (20.2s).

The next run, `53258172143`, stopped earlier with Linux `ExecutableFileBusy`/ETXTBSY
when a new standalone-binary fixture was copied/executed concurrently with another
CLI test spawning processes. Commit `9aecea6` serializes these two process/fixture
cases with a test-local mutex to avoid inherited writable-copy descriptors. It keeps
the standalone binary and all assertions; pure tests remain parallel. Twenty repeated
CLI runs, the full 85-test native suite and mandatory local gates pass.

Complete [PR run 53259167251](https://github.com/getmatedev/mate/actions/runs/53259167251)
passed on `9aecea6`, including both follow-ups and all browser/editor checks. These
changes stabilize complete-source test fixtures, without changing published runtime
packages, relaxing assertions or increasing retries/timeouts. Failure logs remain
in the delivery evidence directory.

## Website integration and production verification

Guide commit `9c637c2` on `feature/bundled-skills-guide` starts at website main
`0933c5f`. `/docs/skills` renders the actual compiler catalog and complete guide
Markdown, source references and version identity. Its shared editing example is
checked with the public compiler; the native CLI is compared from an empty directory.
Both new tests first failed on 0.17.0's absent guidance API. With public beta
0.18.0-beta.1, all **13 example/native tests and 28 browser/mobile scenarios pass
(17.0s)**. Normal adoption `833f3df` pins 0.18.0; all 13 examples and 28 browser
scenarios pass again (16.7s).

[Website #30](https://github.com/getmatedev/website/pull/30) merged at **05:45:03Z**
as `5db955e68946c421fbb61d534dd3349b8d1cee0b`, also tag **v1.9.0**. PR CI
[53254880645](https://github.com/getmatedev/website/actions/runs/53254880645), main CI
[53255878209](https://github.com/getmatedev/website/actions/runs/53255878209) and Release
[53255878343](https://github.com/getmatedev/website/actions/runs/53255878343) passed,
including production-preview and Docker browser suites.

A fresh cache-busted request at **05:49:08Z** confirmed `/docs/skills` with
**Available in Mate 0.18.0**. `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run
test:e2e` passed **all 28 production scenarios in 15.4s**, including exact catalog/
complete Markdown, keyboard disclosure, mobile layout and prior Playground/graph/
check/manifest/snippet behavior. No manual hosting intervention was needed.

Public guide: https://getmate.dev/docs/skills. Implementation delivery is verified;
research #90 remains open for separately scoped repair plans and checked patches.

## Retained evidence

- `.release-validation/bundled-skills-delivery/`: local/stamped-build/gate logs,
  publisher logs, registry readiness, production readiness and current summary.
- `.release-validation/bundled-skills-0.18.0-beta.1/` and `bundled-skills-0.18.0/`:
  isolated consumers, signature/provenance reports and normal inventory/checksums.
- `.release-validation/ci-53254638630/`: original Darwin harness failure evidence.
- `.release-validation/ci-53255637856/`: complete passing fixed-source platform matrix.

Related: [[features/026-bundled-skills/checklist]], [[docs/tooling/bundled-skills]], [[docs/language/mate-spec/known-gaps]], [[docs/release/component-graph-validation]], [[docs/release/stable-publication]].
