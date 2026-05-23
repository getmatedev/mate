# @getmate/compiler

`@getmate/compiler` provides the Mate WebAssembly compiler runtime used by `@getmate/mate`.

It also exposes a reusable installer API for platform-specific `mate` binaries.

## What this package contains

- `index.js` runtime API
- `install.js` binary installer API
- `wasm/mate.js` Emscripten loader
- `wasm/mate.wasm` universal compiler binary

## Install

```bash
bun add @getmate/compiler
```

## Usage

```js
import { Mate } from '@getmate/compiler';

const { compile } = await Mate();
const output = compile(sourceCode, 'component-name');
```

`compile(source, name)` returns the generated JavaScript as a string.

## Binary installer API

```js
import { installBinary } from '@getmate/compiler/install';

await installBinary({
  packageRoot,
  version,
  releaseTag: `v${version}`,
});
```

`installBinary` installs the platform-specific executable under `vendor/<target>` in the provided `packageRoot`.

## Build (repository development)

From this package directory:

```bash
bun run build
```

Other useful scripts:

```bash
bun run cargo:update
bun run cargo:build
```

This builds:

- native `mate` CLI binary (platform-specific, for local development/release artifacts)
- WASM runtime artifacts (`wasm/mate.js`, `wasm/mate.wasm`)

## Notes

- The npm package distribution focuses on the universal WASM runtime.
- Platform-specific executables are distributed separately by release artifacts.


