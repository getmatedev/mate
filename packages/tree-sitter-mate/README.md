<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/tree-sitter-mate

Tree-sitter grammar package for Mate language tooling.

## Installation

```bash
bun add @getmate/tree-sitter-mate
```

## What This Package Provides

- Mate grammar source (`grammar.js`)
- Node binding entrypoint (`bindings/node`)
- Query files (`queries/*`)
- WASM grammar output (`tree-sitter-mate.wasm`)

## Basic Usage (Node)

```js
const grammar = require('@getmate/tree-sitter-mate');
```

## CLI

```bash
tree-sitter-mate --version
tree-sitter-mate ./component.mate
```

## Scripts

```bash
bun run --filter @getmate/tree-sitter-mate build
bun run --filter @getmate/tree-sitter-mate test
```

## Runtime Distribution

For runtime-only consumers that should avoid native build behavior, use the runtime dist in `packages/tree-sitter-mate/npm` when published.
