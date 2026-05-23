# @getmate/compiler

`@getmate/compiler` supports two compiler modes:

1. **WASM mode** (use from JS/TS)
2. **Mate binary mode** (install/use the CLI executable)

## Install

```bash
bun add @getmate/compiler
```

## 1) WASM mode

```js
import { Mate } from '@getmate/compiler';

const { compile } = await Mate();
const output = compile(sourceCode, 'component-name');
```

`compile(source, name)` returns generated JavaScript.

## 2) Mate binary mode

When using the Mate CLI flow, the `mate` binary is installed for your platform.

You can verify it with:

```bash
mate --version
```
