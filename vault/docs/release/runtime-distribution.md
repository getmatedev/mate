# Runtime Distribution Strategy

This document defines what is shipped to end users and how release artifacts are assembled.

## Platform binary strategy (`@getmate/mate`)

Mate CLI binaries are built per target and packaged with stable target names:

- `darwin-arm64`
- `linux-x64-gnu`
- `win32-x64-msvc`

Release artifacts follow:

- `mate-v<version>-<target>.<ext>`
- `tree-sitter-mate-v<version>-<target>.<ext>`

The npm package bundles `darwin-arm64` by default and uses installer fallback for other targets.

## Tree-sitter runtime strategy (`@getmate/tree-sitter-mate`)

Published package source is `packages/tree-sitter-mate/` and contains runtime-only files under `dist/`:

- `index.js` (WASM loader helpers)
- `tree-sitter-mate.wasm`
- `README.md`

The WASM file is injected during release CI from the built grammar output.

This avoids `node-gyp` and postinstall compilation for end users.

## Compiler runtime strategy (`@getmate/compiler`)

Published package source is `packages/compiler/` with runtime artifacts assembled under `dist/`:

- `dist/artifacts/wasm/index.js`
- `dist/artifacts/wasm/matec-runtime.js`
- `dist/artifacts/wasm/matec.wasm`
- `dist/artifacts/vendor/<target>/matec(.exe)`

`build:dist` assembles runtime WASM artifacts and a bundled local CLI binary into `dist/`.
