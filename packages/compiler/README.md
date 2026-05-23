# @getmate/compiler

`@getmate/compiler` is the npm package that provides:

- the Mate WebAssembly compiler runtime, and
- the binary installer API for the Mate CLI.

## Install

```bash
bun add @getmate/compiler
```

## Usage

```js
import { Mate } from '@getmate/compiler';

const { compile } = await Mate();
const output = compile(sourceCode, 'component-name');
```

`compile(source, name)` returns the generated JavaScript as a string.

## Install Mate binary

```js
import { installBinary } from '@getmate/compiler/install';

await installBinary({
  packageRoot,
  version,
  releaseTag: `v${version}`,
});
```
