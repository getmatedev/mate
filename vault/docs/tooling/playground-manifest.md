# Playground Manifest Inspector

Delivered in Mate 0.13.0 and the public [manifest guide](https://getmate.dev/docs/manifest).
Publication, package provenance and deployed browser evidence are in
[[docs/release/playground-manifest-validation]].

## Contract

What: Add a Manifest view to the existing Focus/Debug/Codegen playground and a public
website guide using compiler-owned schema 1 from `Matec().manifest()`.

Why: Make the published component contract inspectable while preserving explicit
unknowns and preventing stale metadata from masquerading as the current source.

Where: `packages/playground/src` and the website's documentation/playground pages.

- Keep `createPlayground(id, snippet?)` compatible; add optional third argument
  `{ view: 'focus' | 'debug' | 'codegen' | 'manifest' }`, defaulting to Focus.
- Create the editor before compiling. Initial invalid code remains editable.
- Reuse one compiler instance per Playground. Each edit immediately invalidates
  metadata/copy state; only the latest revision may publish a result.
- Ready metadata uses the stable name `custom-component`, independently of the
  unique preview custom-element identity. JSON is the unmodified manifest.
- Invalid input clears structured facts and JSON, disables copying and shows the
  diagnostic. Recovery uses the same compiler instance.
- Manifest view does not mount/evaluate generated component JavaScript. Starting
  directly in Manifest allows inspection of source with side-effectful defaults.
  Focus/Debug/Codegen remain executable previews; changing views does not undo
  side effects from a preview that has already run.
- Separate declared public props, private state, local snippets, static dependencies,
  template facts and diagnostics. Requiredness/emitted events remain unknown;
  initializer hints and renderable usage are labeled as inferred.
- Render source-derived strings as text, never markup. Copy JSON uses the clipboard
  when available and offers selection when unavailable, without false success.
- Support keyboard view switching through native buttons with pressed state,
  accessible labels, readable errors and a stacked mobile layout without page overflow.

The website guide adopts the published inspector package set and links into its
Manifest view. It explains conservative hints, unknown contracts, CLI/API usage and
an editable example. Tests share the displayed source with actual compiler checks.

Related: [[features/021-playground-manifest/checklist]], [[docs/language/component-manifest]], [[docs/release/component-manifest-validation]], [[docs/release/playground-manifest-validation]], [[docs/tooling/editor-diagnostics]].
