# Contributing to the Playground

Edit `src/`; `dist/` is generated. The public entry point is `createPlayground`.
Preserve its existing call forms and keep metadata inspection independent from
executing the generated preview.

From the repository root, within an approved build scope:

```bash
bun install --frozen-lockfile
bun run --filter @getmate/playground test
bun run --filter @getmate/playground build
bun run --filter tests test:playwright -- playground-manifest.spec.js playground-diagnostics.spec.js
```

`compiler-state.js` owns asynchronous initialization and revision-safe outcomes.
Its unit tests cover stale results, diagnostic invalidation, recovery and compiler reuse.
`diagnostics.js` converts compiler UTF-16 coordinates to Monaco ranges without I/O;
`diagnostics-view.js` owns model markers and accessible source-navigation controls.
Real compiler reports cover full/empty/null ranges and Unicode/CRLF coordinates.
`manifest-view.js` renders source-derived strings as text and exposes exact JSON.
The browser fixture consumes the built package through its real workspace dependency;
its pinned Monaco CDN requests use installed Monaco files during CI.

CI already runs the Playground unit script and the complete Playwright suite after
workspace setup. Before a PR, run the root `test:ci`, grammar runtime and highlighter
gates required by repository governance. Check desktop/mobile layouts, copy fallback,
initial invalid source, rapid edits, keyboard diagnostic navigation and the existing
executable views. Diagnostic browser tests also inspect Monaco's markers and selection.

The source manifests retain development versions. The release pipeline synchronizes
published versions; do not hand-edit `dist` or bump package versions for publication.
