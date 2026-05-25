# @getmate/compiler — Development (Rust/WASM)

This guide is for contributors working on the Rust compiler project.

## Location

Run development commands from:

```bash
packages/compiler/dev
```

## dist + dev philosophy

- `dist/` is the runtime distribution surface shipped to npm.
- `dev/` is the compiler development surface.
- `dev/src/`, `dev/wasm/`, and `dev/scripts/` generate and validate `dist/`.
- `bun run --filter @getmate/compiler build:dist` assembles runtime files from development artifacts.

## Build commands

From repository root:

```bash
bun run --filter @getmate/compiler build
bun run --filter @getmate/compiler make:install
bun run --filter @getmate/compiler make:cli
bun run --filter @getmate/compiler make:wasm
bun run --filter @getmate/compiler build:dist
```

Equivalent Make targets (under `dev/`):

- `make -C dev install` -> `cargo update`
- `make -C dev cli` -> builds release binary and installs local `matec`
- `make -C dev wasm` -> builds `dev/wasm/mate.js` and `dev/wasm/mate.wasm`
- `make -C dev build` -> runs `cli` and `wasm`

## Notes

- `packages/compiler/README.md` is package-user focused (published npm docs).
- Keep implementation and development details in this file.
