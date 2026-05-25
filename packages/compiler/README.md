<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/compiler

Compiler runtime package for Mate with WASM API and platform binary installer helpers.

Published runtime artifacts are distributed from `dist/`.

## Installation

```bash
bun add @getmate/compiler
```

## Usage

```js
import { Mate } from '@getmate/compiler';

const { compile } = await Mate();
const js = compile('<h1>Hello</h1>', 'hello-world');
```

## Binary Installation

During install, the package can provide a platform binary for:

- `darwin-arm64`
- `linux-x64-gnu`
- `win32-x64-msvc`

It installs from the bundled package vendor binaries through `installBinary`.

## Binary Usage

Verify installation:

```bash
matec --version
```

Core commands:

```bash
matec ./component.mate
matec ./component.mate --out ./component.js
```

## API

- `Mate(): Promise<{ compile(source: string, name: string): string }>`
- `installBinary(options)` via `@getmate/compiler/install`

## WASM Runtime

- Loader: `dist/wasm/matec.js`
- Module: `dist/wasm/matec.wasm`
