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
import { Mate } from '@getmate/compiler';

const { compile } = await Mate();
const js = compile('<h1>Hello</h1>', 'hello-world');
```

## API

- `Mate(): Promise<{ compile(source: string, name: string): string }>`

## WASM Runtime

- Entry: `dist/artifacts/wasm/index.js`
- Loader: `dist/artifacts/wasm/matec-runtime.js`
- Module: `dist/artifacts/wasm/matec.wasm`
