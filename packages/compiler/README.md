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
matec src/app.mate --out src/app.js
```

- Binary wrapper: `dist/bin/matec.js`
- Bundled native binary: `dist/artifacts/vendor/<target>/matec(.exe)`

## WASM Runtime

- Entry: `dist/artifacts/wasm/index.js`
- Loader: `dist/artifacts/wasm/matec-runtime.js`
- Module: `dist/artifacts/wasm/matec.wasm`
