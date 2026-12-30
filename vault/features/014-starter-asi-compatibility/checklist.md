# Starter ASI Compatibility

Branch: `feature/starter-asi-compatibility`
Base: beta `a21c73293f79b22a70560e2af693c58b8a3d8887`.
Scope: unblock the props-v1 release validation requested by the maintainer.

## Checklist

- [~] F0. Record the beta validation blocker and regression plan.
  - Created: 2026-12-30T10:28:56Z
  - Evidence: public `0.10.0-beta.1` fails the canonical starter in all three targets in run `52728840242`, attempt 2. Direct native compilation reproduces `Mate 1:41: invalid Mate syntax` and the AST contains a missing import semicolon.
- [ ] F1. Repair quoted-attribute lookahead at the JavaScript/template boundary.
  - Created: 2026-12-30T10:28:56Z
  - Tests: canonical starter unchanged, quoted/multiple/boolean attributes, whitespace, single/double quotes, self-closing roots, syntax rejection and comparison continuation.
- [ ] F2. Cover the real starter through WASM and the browser pipeline.
  - Created: 2026-12-30T10:28:56Z
  - Tests: compile the bundled canonical files with the real runtime; serve the unchanged starter app and counter with Vite and exercise its counter.
- [ ] F3. Run gates and prepare the corrective PR before promotion.
  - Created: 2026-12-30T10:28:56Z
  - Gates: grammar corpus/runtime, Cargo, WASM API, Vite plugin, Playwright, Jest/Storybook, highlighter. Promotion remains gated on a corrected beta passing public installation.

## Progress Log

- 2026-12-30T10:28:56Z — F0 — The accepted beta-validation/promotion plan exposed a real starter regression. The ASI scanner advances again after a quoted attribute value and can consume the root tag's `>`, then scan into its children. Strict props syntax validation exposes the missing-semicolon recovery node. Fix the scanner rather than modifying the canonical starter.

Related: [[docs/release/props-beta-validation]], [[docs/language/mate-spec/03-template]], [[features/013-shadow-directive-compatibility/checklist]].
