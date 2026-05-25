# Compiler Development Surface

This folder is the explicit `dev/` marker for the compiler package strategy.

- `dist/` is the npm runtime distribution surface.
- `dev/` is the internal development surface.

Current development sources and tooling remain in the package root paths:

- `src/` (Rust source)
- `wasm/` (generated runtime artifacts used to assemble `dist/`)
- `scripts/` (build helpers)
- `test/` (runtime and installer tests)

`dev/` exists to keep the `dist + dev` package philosophy explicit and discoverable.
