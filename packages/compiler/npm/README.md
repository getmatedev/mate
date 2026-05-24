# @getmate/compiler

Runtime distribution for the Mate compiler.

This package ships only runtime assets:

- `index.js`
- `install.js`
- `vendor/**` (optional bundled binaries)
- `wasm/matec.js`
- `wasm/matec.wasm`

The WASM and optional bundled binary assets are injected by release CI.
