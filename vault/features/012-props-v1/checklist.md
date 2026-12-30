# Props v1

Issue: [#88](https://github.com/getmatedev/mate/issues/88)
Branch: `feature/props-v1`

## Scope

Explicit public component inputs using `let { name, count = 0 } = props()`;
reactive parent-to-child property passing; per-instance defaults restored on
`undefined`; read-only binding diagnostics; native/WASM parity. The maintainer
approved the necessary builds and test gates on 2026-12-29 and requested that
authorization be recorded in the global agent rule.

The maintainer explicitly requested PR publication on 2026-12-29. The PR targets
`beta`, as required by the main-promotion guard. Implementation evidence is
recorded below; items are closed only after their commit references are available.

## Checklist

- [x] F0. Establish the branch, implementation contract, and validation plan.
  - Created: 2026-12-29T19:22:39Z
  - Commits: 5a37e8b
  - Evidence: clean baseline `fff2b3b`; scoped build authorization recorded in `~/.config/opencode/AGENTS.md`.
- [x] F1. Add pure compiler analysis, props/default lowering, and diagnostics.
  - Created: 2026-12-29T19:22:39Z
  - Commits: 059ac25
  - Tests: supported declarations, separate public/internal metadata, invalid forms, duplicate/reserved names, writes, lexical shadowing, defaults, syntax errors.
  - Evidence: `model.rs`, `expression.rs`, props accessors, checked CLI and recoverable WASM diagnostics; Rust and runtime API tests pass.
- [x] F2. Lower imported component tags and property bindings in the compiler.
  - Created: 2026-12-29T19:22:39Z
  - Commits: 059ac25
  - Tests: aliases, static/dynamic/bare props, callbacks, objects, nested expressions, native attributes, self-closing tags and nested children.
  - Evidence: compiler-owned import/tag lowering; all input kinds and nested/root component cases covered by compiler and browser tests.
- [x] F3. Validate regenerated native/WASM and real component behavior.
  - Created: 2026-12-29T19:22:39Z
  - Commits: 059ac25
  - Tests: CLI diagnostics, WASM error recovery, parent updates, undefined reset, null/false/zero, object identity, callbacks, per-instance defaults, shadowed names.
  - Evidence: regenerated native/WASM artifacts; final Cargo, WASM API and `CI=1 bun run test:ci` runs passed.
- [x] F4. Complete documentation, CI coverage audit, and memory evidence.
  - Created: 2026-12-29T19:22:39Z
  - Commits: 059ac25
  - Gates: Cargo regression tests; grammar corpus; compiler runtime tests; Jest/Storybook `bun run test:ci`; Vite plugin tests; highlighter tests.
  - Evidence: contract and README updated; all new tests are covered by `.github/workflows/tests.yml`; the atomic implementation commit records F1–F4.

## Validation evidence

Final local compiler/browser validation completed on 2026-12-29. The maintainer's
subsequent PR request authorizes commits and branch publication. Merge and release
publication are separate from this PR-preparation pass.

| Command | Result | CI coverage |
| --- | --- | --- |
| `bun run doctor -- --yes` | Passed | Existing workflow doctor step |
| `bun run setup -- --yes` | Passed; generated grammar/native/WASM/playground | Existing bootstrap step |
| `cargo test --manifest-path packages/compiler/dev/Cargo.toml` | 19 passed (6 unit, 13 integration; declaration/write tables include additional cases) | Existing compiler regression step |
| `node --test packages/compiler/test/runtime-api.test.js` | 3 passed | Added compiler runtime API step |
| `bun run --cwd packages/tree-sitter-mate/dev test:grammar` | 164 corpus cases passed | Existing grammar step |
| `CI=1 bun run test:ci` | 29 Jest tests, 12 snapshots, 15 Chromium interactions passed | Existing full test step |
| `bun run --filter @getmate/tree-sitter-mate test` | 4 runtime tests passed | Bootstrap builds artifacts; grammar corpus runs separately in CI |
| `bun run --filter @getmate/vite-plugin test` | 14 passed | Existing Vite plugin step |
| `bun run --filter @getmate/highlighter test` | 2 passed | Existing highlighter step |

The final native/WASM build used `bun run --filter @getmate/compiler build` after
the async-reference regression fix. Generated artifacts are ignored runtime output;
no generated files were manually edited. Existing unused-parameter Rust warnings
and Storybook dependency/chunk warnings do not fail the gates.

## Progress Log

- 2026-12-29T19:22:39Z — F0 — Working tree: created feature branch and confirmed required toolchains with `bun run doctor -- --yes`.
- 2026-12-29T19:22:39Z — F0 — Code inspection contradicts #88's assumptions about typed declarations and attribute-preserving tag rewriting. The v1 contract uses the existing JavaScript grammar and compiler-owned component lowering; TypeScript is deferred explicitly.
- 2026-12-29T19:42:33Z — F1/F2 — Working tree: implemented pure metadata/diagnostics, source-preserving scoped expression rewriting, default-restoring accessors and compiler-owned component inputs. Initial props regressions failed before implementation and now pass.
- 2026-12-29T19:42:33Z — F3 — Working tree: fixed regression-tested self-closing roots, conditional text interpolation and async callback shadowing/self-dependencies. Updated two existing snapshots only for preserved arrow-function whitespace.
- 2026-12-29T19:42:33Z — F4 — Working tree: all required gates above passed; documented the v1 contract, CI coverage and scoped build approval. Commit-linked checklist completion is pending explicit publication instructions.
- 2026-12-29T19:51:21Z — F0 — Maintainer requested a PR. Verified `beta` as the permitted feature base and `enhancement` as the existing type label; all three mandatory local pre-PR gates passed again.
- 2026-12-29T19:51:21Z — F0 — `5a37e8b` records the checklist baseline; the tested implementation is being committed as one compiler/runtime/test contract.
- 2026-12-29T19:53:02Z — F1/F2/F3/F4 — `059ac25` records the implementation, regression coverage, CI wiring and language contract. All checklist items now have commit evidence; the feature is ready for a PR to `beta`.

Related: [[docs/language/mate-spec/02-props]], [[docs/release/stable-publication]], [[docs/release/props-beta-validation]], [[features/015-props-release-adoption/checklist]].

Post-merge shadow-directive regression: [[features/013-shadow-directive-compatibility/checklist]].
