# Contributing to the Mate extension

Use the repository's Node.js and Bun versions. From the repository root:

```bash
bun install --frozen-lockfile
bun run setup -- --yes
bun run --filter vscode-mate test
```

Setup regenerates the compiler and bundles its analysis/check runtime into the ignored
`runtime/` directory. After a compiler-only rebuild, refresh the extension assets
with `bun run setup -- --editor --yes` or `bun run --filter vscode-mate build`.

Open this package as an extension project and launch an Extension Development Host
to edit the `.mate` samples. Reload that host after rebuilding compiler assets.

## Tests

- `bun run --filter vscode-mate test` runs language-service tests against the real
  bundled WASM analyzer/checker, including partial input, Unicode/CRLF, imports and
  coded full/empty/null diagnostic ranges,
  plus TextMate tokenization with the same grammar engine used by VSCode.
- `bun run --filter vscode-mate test:host` runs completion, definition, hover and
  diagnostic checks in an isolated VSCode Extension Host, including immediate
  invalidation, recovery and isolation from other providers' diagnostics.
- Set `VSCODE_EXECUTABLE_PATH` to an installed VSCode executable to reuse it;
  otherwise the test runner downloads the pinned version. `VSCODE_VERSION` can
  select another test version.
- Linux CI uses `xvfb-run -a bun run --filter vscode-mate test:host` for the pinned
  version and the minimum supported version, `1.82.0`.

Each test host uses a fresh temporary profile/extensions directory, so different
VSCode versions do not share Chromium caches or editor state. Test fixtures live in
`test/fixtures`; the suite does not require or publish Marketplace credentials.

## Structure

- `extension.js`: VSCode adapter, document/import loading, cache and subscriptions.
- `language-service.cjs`: completion/navigation/diagnostic decisions using compiler facts.
- `load-compiler.cjs`: singleton loader for bundled analysis/checking with schema checks.
- `grammars/`: TextMate highlighting.
- `scripts/build-runtime.cjs`: deterministic compiler asset and license assembly.

The compiler's Emscripten link explicitly targets Node.js 18.3+, matching the
minimum supported runtime of current toolchains. VSCode 1.82 includes Node.js 18.15;
older 1.74 hosts embed Node.js 16 and cannot load the CI-built WASM runtime.

## Packaging and publication

```bash
bun run --filter vscode-mate package
```

The prepublish step builds the self-contained runtime. Development dependencies
and test data are excluded using `.vscodeignore`; generated WASM assets are included.
Packaging then runs `test:package`, extracting the VSIX to a temporary directory and
loading its actual analysis/check runtime without workspace dependencies. It checks
Unicode spans, recovery, excluded development files and prints the archive SHA-256.
This verification requires `unzip` (available on macOS and the Linux CI runner).

`.github/workflows/publish-vscode-extension.yml` builds the compiler and validates
the extension before its existing publish step. Publication is enabled only by
`ENABLE_VSCODE_MARKETPLACE_PUBLISH=true` and the `VSCE_PAT` secret after publisher
setup. Keep PR titles conventional and include summary and test evidence.
