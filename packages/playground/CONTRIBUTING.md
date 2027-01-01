# Contributing to the Playground

Edit `src/`; `dist/` is generated. The public entry point is `createPlayground`.
Preserve its existing call forms and keep metadata inspection independent from
executing the generated preview.

From the repository root, within an approved build scope:

```bash
bun install --frozen-lockfile
bun run --filter @getmate/playground test
bun run --filter @getmate/playground build
bun run --filter tests test:playwright -- playground-manifest.spec.js
```

`compiler-state.js` owns asynchronous initialization and revision-safe outcomes.
Its unit tests cover stale results, invalidation, recovery and compiler reuse.
`manifest-view.js` renders source-derived strings as text and exposes exact JSON.
The browser fixture consumes the built package through its real workspace dependency;
its pinned Monaco CDN requests use installed Monaco files during CI.

CI already runs the Playground unit script and the complete Playwright suite after
workspace setup. Before a PR, run the root `test:ci`, grammar runtime and highlighter
gates required by repository governance. Check desktop/mobile layouts, copy fallback,
initial invalid source, rapid edits and the existing executable views.

The source manifests retain development versions. The release pipeline synchronizes
published versions; do not hand-edit `dist` or bump package versions for publication.
