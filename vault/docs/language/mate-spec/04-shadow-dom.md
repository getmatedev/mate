# Shadow DOM Configuration

## Rule: source directives and project defaults

- Expected: `none` (light DOM) is the internal default. A configured project mode
  supplies a default; an explicit component directive overrides it.
- Current: repaired and published in `0.10.0`. The grammar recognizes actual
  directive nodes; strict syntax and props ownership validation remain active.
  Public delivery evidence is tracked in [[docs/release/props-beta-validation]].
- Evidence: `packages/vite-mate-plugin/index.js` (`applyProjectShadowMode`),
  `packages/compiler/dev/src/strategies/lit_strategy/transform.rs`,
  `strategy.rs`, and `packages/tree-sitter-mate/dev/grammar.js`.
- Gap: the project-mode compilation regression is resolved and verified through
  native, WASM and public-consumer browser tests.
- Next: the independent snippet-composition contract is tracked in #89 and
  [[docs/language/mate-spec/05-snippets]].

## Directive contract

A component may place `<!-- mate:shadow=open -->`, `<!-- mate:shadow=closed -->`,
or `<!-- mate:shadow=none -->` before its source or after its root element.
Directives are top-level configuration nodes, not rendered HTML comments. The
last actual directive wins, so the plugin's prepended project default has lower
priority than an authored header or footer. Values accept ASCII case variations
and surrounding whitespace. An unsupported authored mode is a compile error.

Text inside JavaScript strings, template strings, ordinary JavaScript comments,
HTML attributes, or template text is not configuration. Ordinary HTML comments
and malformed source remain subject to the existing grammar and diagnostics.

The compiler parses the original source: authored directive lines and columns
remain part of its diagnostic coordinates. The plugin removes the one synthetic
project-default line from a reported compiler location, so users see coordinates
relative to their original `.mate` file.

## Runtime behavior

- `none`: render into the host element.
- `open`: render into an open shadow root.
- `closed`: render into a closed shadow root; validate behavior through public
  interactions/callbacks rather than querying private DOM.

This fixes the existing configuration contract. Compiler-managed Mate composition
is specified separately in [[docs/language/mate-spec/05-snippets]].

## Implementation record

What: Top-level `shadow_directive` grammar nodes drive compiler configuration.
The plugin remaps diagnostic lines after its synthetic project-default marker.

Why: Props v1 began rejecting parser errors, exposing that the existing marker was
not legal syntax. The previous raw-text resolver also treated strings/comments
containing `mate:shadow=` as configuration. Parsing the original source preserves
native/WASM positions and prevents those false positives.

Where: `packages/tree-sitter-mate/dev/grammar.js`, the generated grammar artifacts,
`packages/compiler/dev/src/strategies/lit_strategy/{strategy,transform}.rs`,
`packages/vite-mate-plugin/index.js`, and their regression tests.

Learned: Helper-only tests accepted the marker without compiling it. The new tests
execute real plugin transform/load hooks and real Vite pages for default/open
project configurations, with explicit `none`, `open`, and `closed` components.
Two existing invalid-input corpus expectations changed only their recovery-tree
shape; multiple roots and ordinary HTML comments are still rejected.

Evidence: 168 corpus cases, 21 Rust tests, 4 compiler WASM API tests, 18 plugin
tests, 5 grammar runtime tests, 6 Playwright scenarios, 29 Jest tests/12 snapshots,
15 Storybook interactions, and highlighter tests/capture parity passed. Exact
commands and CI coverage are in [[features/013-shadow-directive-compatibility/checklist]].

Related: [[docs/language/mate-spec/02-props]], [[docs/language/mate-spec/known-gaps]],
[[features/002-shadow-mode-options/checklist]], [[features/013-shadow-directive-compatibility/checklist]].
