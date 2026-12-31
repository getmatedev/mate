# Contributing to the Mate extension

Use the repository's Node.js and Bun versions. From the repository root:

```bash
bun install --frozen-lockfile
bun run setup -- --yes
bun run --filter vscode-mate test
```

Setup regenerates the compiler and bundles its analysis runtime into the ignored
`runtime/` directory. After a compiler-only rebuild, refresh the extension assets
with `bun run setup -- --editor --yes` or `bun run --filter vscode-mate build`.

Open this package as an extension project and launch an Extension Development Host
to edit the `.mate` samples. Reload that host after rebuilding compiler assets.

## Tests

- `bun run --filter vscode-mate test` runs language-service tests against the real
  bundled WASM analyzer, including partial input, Unicode, imports and diagnostics,
  plus TextMate tokenization with the same grammar engine used by VSCode.
- `bun run --filter vscode-mate test:host` runs completion, definition, hover and
  diagnostic checks in an isolated VSCode Extension Host.
- Set `VSCODE_EXECUTABLE_PATH` to an installed VSCode executable to reuse it;
  otherwise the test runner downloads the pinned version. `VSCODE_VERSION` can
  select another test version.
- Linux CI uses `xvfb-run -a bun run --filter vscode-mate test:host` for the pinned
  version and the minimum supported version, `1.74.0`.

The test host uses an isolated profile/extensions directory. Test fixtures live in
`test/fixtures`; the suite does not require or publish Marketplace credentials.

## Structure

- `extension.js`: VSCode adapter, document/import loading, cache and subscriptions.
- `language-service.cjs`: completion/navigation/diagnostic decisions using compiler facts.
- `load-analyzer.cjs`: loader for the bundled analysis runtime.
- `grammars/`: TextMate highlighting.
- `scripts/build-runtime.cjs`: deterministic compiler asset and license assembly.

## Packaging and publication

```bash
bun run --filter vscode-mate package
```

The prepublish step builds the self-contained runtime. Development dependencies
and test data are excluded using `.vscodeignore`; generated WASM assets are included.

`.github/workflows/publish-vscode-extension.yml` builds the compiler and validates
the extension before its existing publish step. Publication is enabled only by
`ENABLE_VSCODE_MARKETPLACE_PUBLISH=true` and the `VSCE_PAT` secret after publisher
setup. Keep PR titles conventional and include summary and test evidence.
