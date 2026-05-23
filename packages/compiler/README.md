# @getmate/compiler

`@getmate/compiler` is the npm package that provides:

- the Mate WebAssembly compiler runtime, and
- the binary installer API used by `@getmate/mate`.

## Install

```bash
bun add @getmate/compiler
```

## Runtime usage

```js
import { Mate } from '@getmate/compiler';

const { compile } = await Mate();
const output = compile(sourceCode, 'component-name');
```

`compile(source, name)` returns generated JavaScript.

## Binary installer usage

```js
import { installBinary } from '@getmate/compiler/install';

await installBinary({
  packageRoot,
  version,
  releaseTag: `v${version}`,
});
```

`installBinary` copies the bundled executable from `@getmate/compiler/vendor/<target>` to `vendor/<target>` in the target package.

When bundled binaries are unavailable (or when `MATE_INSTALL_SOURCE=remote`), it can install from a public release URL using `version`/`releaseTag`.

## Published files

- `index.js`
- `install.js`
- `vendor/**`
- `wasm/mate.js`
- `wasm/mate.wasm`

## Repository development

From `packages/compiler`:

```bash
bun run cargo:update
bun run cargo:build
bun run build-wasm
```
