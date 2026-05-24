# @getmate/tree-sitter-mate

Runtime-only distribution for Mate tree-sitter in WASM form.

This package intentionally ships only:

- `index.js` loader helpers
- `tree-sitter-mate.wasm`

It does **not** run `node-gyp` or postinstall build steps.

## Usage

```js
import { getWasmUrl, fetchWasmModule } from '@getmate/tree-sitter-mate';

const wasmUrl = getWasmUrl();
const wasmModule = await fetchWasmModule();
```

## Release packaging

The `tree-sitter-mate.wasm` artifact is injected by CI during release from the grammar build output.
