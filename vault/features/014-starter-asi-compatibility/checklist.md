# Starter ASI Compatibility

Branch: `feature/starter-asi-compatibility`
Base: beta `a21c73293f79b22a70560e2af693c58b8a3d8887`.
Scope: unblock the props-v1 release validation requested by the maintainer.

## Checklist

- [x] F0. Record the beta validation blocker and regression plan.
  - Created: 2026-12-30T10:28:56Z
  - Commits: 04de95b
  - Evidence: public `0.10.0-beta.1` fails the canonical starter in all three targets in run `52728840242`, attempt 2. Direct native compilation reproduces `Mate 1:41: invalid Mate syntax` and the AST contains a missing import semicolon.
- [x] F1. Repair quoted-attribute lookahead at the JavaScript/template boundary.
  - Created: 2026-12-30T10:28:56Z
  - Commits: 0b983f0
  - Tests: canonical starter unchanged, quoted/multiple/boolean attributes, whitespace, single/double quotes, self-closing roots, syntax rejection and comparison continuation.
- [x] F2. Cover the real starter through WASM and the browser pipeline.
  - Created: 2026-12-30T10:28:56Z
  - Commits: 0b983f0
  - Tests: compile the bundled canonical files with the real runtime; serve the unchanged starter app and counter with Vite and exercise its counter.
- [x] F3. Run gates and document the corrective release path.
  - Created: 2026-12-30T10:28:56Z
  - Commits: 0b983f0
  - Gates: grammar corpus/runtime, Cargo, WASM API, Vite plugin, Playwright, Jest/Storybook, highlighter. Promotion remains gated on a corrected beta passing public installation.

## Local validation

- `bun run setup -- --yes`: passed; native/WASM artifacts regenerated from the scanner source.
- `bun run --cwd packages/tree-sitter-mate/dev test:grammar`: 171 cases passed.
- `cargo test --manifest-path packages/compiler/dev/Cargo.toml`: 24 tests passed; the canonical starter failed before the repair.
- `node --test packages/compiler/test/runtime-api.test.js`: 5 passed, including unchanged canonical starter files.
- `CI=1 bun run --filter tests test:playwright`: 7 passed, including the real starter counter.
- `bun run test:ci`: 29 Jest tests, 12 snapshots, 15 Chromium interactions passed.
- `bun run --filter @getmate/tree-sitter-mate test`: 5 passed.
- `bun run --filter @getmate/highlighter test`: 2 passed.
- `bun run --filter @getmate/highlighter mate:capture:verify`: 26 Node/browser captures matched.
- `bun run --filter @getmate/vite-plugin test`: 18 passed.

All new regression tests run through existing Cargo, grammar, compiler-runtime
and Playwright steps in `.github/workflows/tests.yml`. The canonical starter and
its provenance hashes remain unchanged. Public `0.10.0-beta.1` stays blocked;
source validation is not replacement evidence for a corrected published beta.

## Progress Log

- 2026-12-30T10:28:56Z — F0 — The accepted beta-validation/promotion plan exposed a real starter regression. The ASI scanner advances again after a quoted attribute value and can consume the root tag's `>`, then scan into its children. Strict props syntax validation exposes the missing-semicolon recovery node. Fix the scanner rather than modifying the canonical starter.
- 2026-12-30T10:37:46Z — F1/F2/F3 — Local gates passed after correcting quoted-value lookahead and adding native/WASM/browser regressions against the original bundled starter. The remaining delivery prerequisite is integration and a new exact-version public-install validation.
- 2026-12-30T10:39:53Z — F1/F2/F3 — `0b983f0` records the scanner fix, regressions and validation evidence. Checklist implementation is complete; promotion remains blocked until the corrected code is integrated and a new public beta is verified.

Related: [[docs/release/props-beta-validation]], [[docs/language/mate-spec/03-template]], [[features/013-shadow-directive-compatibility/checklist]].
