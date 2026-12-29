<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/compiler

Compiler runtime package for Mate with WASM API.

Published runtime artifacts are distributed from `dist/`.

## Installation

```bash
bun add @getmate/compiler
```

## Usage

```js
import { Matec } from '@getmate/compiler';

const { compile } = await Matec();
const js = compile('<h1>Hello</h1>', 'hello-world');
```

## API

- `Matec(): Promise<{ compile(source: string, name: string): string }>`
- `compile` throws `SyntaxError` with a source line and column for invalid syntax
  or unsupported props declarations/writes. The same compiler instance remains
  usable after a diagnostic.

## Public component inputs

Props v1 uses an explicit declaration, separate from internal `let` state:

```mate
let { label, count = 0 } = props()

<p>{label}: {count}</p>
```

Parents pass values through imported component tags, for example
`<Counter label="Clicks" count={count} />`. Inputs retain their JavaScript values
and react to parent updates. An omitted or `undefined` value uses the component's
cached per-instance default. Child code cannot assign to a prop; pass a callback
prop to request changes from the parent.

See the [props v1 contract](../../vault/docs/language/mate-spec/02-props.md) for
supported forms, reserved host attributes, and explicitly deferred syntax.

## CLI

```bash
matec --help
```

If the package is installed in your project, run it with Bun:

```bash
bunx matec --help
```

Compile a `.mate` file:

```bash
matec src/app.mate
```

Write output to a file:

```bash
matec src/app.mate --output src/app.js
```

- Binary wrapper: `dist/bin/matec.js`
- Bundled native binary: `dist/artifacts/vendor/<target>/matec(.exe)`
- Invalid source exits non-zero with a diagnostic and preserves an existing
  output file.

## WASM Runtime

- Entry: `dist/artifacts/wasm/index.js`
- Loader: `dist/artifacts/wasm/matec-runtime.js`
- Module: `dist/artifacts/wasm/matec.wasm`
