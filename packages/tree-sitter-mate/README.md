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

High-level API (ready to consume):

- `parseMate(code, options?)`
- `getMateCaptures(code, options?)`

```js
import { parseMate } from '@getmate/tree-sitter-mate';

const tree = await parseMate('<div>Hello</div>');
```

```js
import { getMateCaptures } from '@getmate/tree-sitter-mate';

const captures = await getMateCaptures('<div>Hello</div>');
```

Options:

- `oldTree`: previous `Tree` for incremental parsing.
- `parseOptions`: forwarded as the third argument to `parser.parse(...)`.

## CLI

```bash
tree-sitter-mate --version
tree-sitter-mate ./component.mate
```
