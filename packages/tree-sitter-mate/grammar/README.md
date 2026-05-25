<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# Tree-sitter Mate (Development)

This directory contains the development sources for the Mate Tree-sitter grammar.

It is a contributor workspace (`@getmate/tree-sitter-mate-dev`, `private: true`) and is not intended to be consumed directly by other packages.

## Directory Purpose

- `grammar.js` and related grammar files: parser source
- `queries/*`: highlight/injection queries
- `test/corpus/*`: grammar fixtures
- `bindings/*`: language bindings used during development/testing
- `../dist/*`: runtime package files committed for distribution (except generated `.wasm`)

## Contributor Workflow

Run commands from this directory:

```bash
bun run build
bun run test
```

Useful commands:

```bash
bun run test:grammar
bun run test:load:grammar
bun run start
```

## Distribution Flow

- Dev sources live here (`packages/tree-sitter-mate/grammar`)
- Runtime package manifest lives at `packages/tree-sitter-mate/package.json`
- Publishable artifacts are assembled to `packages/tree-sitter-mate/dist`

From repository root:

```bash
bun run --filter @getmate/tree-sitter-mate build
```

That command generates grammar artifacts in this dev package, then prepares runtime files under `../dist`.

## Runtime Contract (Monorepo)

- `@getmate/tree-sitter-mate-dev` (`packages/tree-sitter-mate/grammar`): development-only grammar workspace.
- `@getmate/tree-sitter-mate` (`packages/tree-sitter-mate/package.json`): runtime package consumed by other workspaces.

Runtime package exports a single high-level parse API:

- `parseMate(code, options?)`
- `getMateCaptures(code, options?)`

In practical terms, the flow is:

1. Build grammar in `grammar` (`tree-sitter-mate.wasm` is generated).
2. Assemble runtime package files into `../dist/artifacts` (including a locally built CLI binary under `../dist/artifacts/vendor`).
3. Consumers import `@getmate/tree-sitter-mate` and can use the high-level parser helpers directly.
