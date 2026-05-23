# Mate

Mate is an experimental language for building reusable Web Components.

This monorepo contains:
- a Rust compiler (`@getmate/mate` runtime output)
- a Tree-sitter grammar (`@getmate/tree-sitter-mate`)
- tooling packages (Vite plugin, Jest transformer, highlighter)
- a playground and Storybook-based tests

## Requirements

- Bun
- Rust toolchain (`rustup`, `cargo`)
- Emscripten (`emcc`) for WASM builds

## Quick Start

```bash
bun install
bun run doctor
bun run setup -- --yes
bun run dev
```

What these commands do:
- `doctor`: validates local prerequisites
- `setup`: builds grammar/parser/playground artifacts
- `dev`: starts dev watchers + Storybook

## Main Commands

```bash
# Setup and development
bun run setup
bun run dev

# Tests
bun run test:unit
bun run test:e2e
bun run test
bun run test:ci

# Storybook
bun run storybook
```

## Workspace Overview

- `packages/mate` -> Mate compiler runtime package
- `packages/highlighter` -> syntax highlighting + Monaco integration
- `packages/vite-mate-plugin` -> Vite transform for `.mate`
- `packages/jest-transformer` -> Jest transform for `.mate`
- `packages/playground` -> interactive browser playground
- `packages/storybook-playground-addon` -> Storybook addon integration
- `packages/tree-sitter-mate` -> grammar and queries
- `packages/compiler` -> Rust compiler sources and WASM runtime package (`@getmate/compiler`)
- `tests` -> unit and e2e suites

## Package Docs

Each package has its own README with usage examples:
- `packages/mate/README.md`
- `packages/highlighter/README.md`
- `packages/vite-mate-plugin/README.md`
- `packages/jest-transformer/README.md`
- `packages/playground/README.md`
- `packages/storybook-playground-addon/README.md`

## Contributing

Please read `CONTRIBUTING.md` before opening pull requests.

## License

Apache-2.0. See `LICENSE`.

Project led by Walter Zalazar: https://github.com/wzalazar
