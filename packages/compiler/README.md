<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/compiler

Compiler runtime package for Mate with WASM API and platform binary installer helpers.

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

It supports bundled-first install with remote release fallback through `installBinary`.

## Binary Usage

Verify installation:

```bash
matec --version
```

Core commands:

```bash
matec ./component.mate
matec ./component.mate --out ./component.js
matec ./component.mate --ast
matec ./component.mate --captures
```

## API

- `Mate(): Promise<{ compile(source: string, name: string): string }>`
- `installBinary(options)` via `@getmate/compiler/install`

## WASM Runtime

- Loader: `wasm/matec.js`
- Module: `wasm/matec.wasm`
