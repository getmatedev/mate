# Compiler-bundled Skills Delivery Validation

Implementation: [#189](https://github.com/getmatedev/mate/issues/189).
Status: local candidate verified; public release/platform and website checks pending.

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

## Remaining delivery evidence

Record protected beta/main PRs, exact source/tag/run/attempt, package/tarball readiness,
isolated consumers and signatures/provenance, the skills-enabled platform matrix,
then website guide/adoption, CI/release and actual production browser verification.
Research #90 remains open; close only implementation #189 after full delivery.

Raw local logs and current checkpoint: `.release-validation/bundled-skills-delivery/`.

Related: [[features/026-bundled-skills/checklist]], [[docs/tooling/bundled-skills]], [[docs/language/mate-spec/known-gaps]], [[docs/release/component-graph-validation]], [[docs/release/stable-publication]].
