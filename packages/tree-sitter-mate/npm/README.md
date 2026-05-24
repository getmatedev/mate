<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/tree-sitter-mate

Runtime-only Mate tree-sitter distribution with WASM and loader helpers.

## Installation

```bash
bun add @getmate/tree-sitter-mate
```

## Usage

```js
import { getWasmUrl, fetchWasmModule } from '@getmate/tree-sitter-mate';

const wasmUrl = getWasmUrl();
const wasmModule = await fetchWasmModule();
```

## CLI

```bash
tree-sitter-mate --version
tree-sitter-mate ./component.mate
```
