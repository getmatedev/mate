# @getmate/compiler — Development (Rust/WASM)

This guide is for contributors working on the Rust compiler project inside the monorepo.

## Location

Run commands from:

```bash
packages/compiler
```

## dist + dev philosophy

- `dist/` is the runtime distribution surface shipped to npm.
- `dev/` is the explicit internal development marker folder for the package.
- `dev/src/`, `dev/wasm/`, and `dev/scripts/` are the active compiler development surface used to generate and validate `dist/`.
- `bun run build:dist` assembles runtime files from development artifacts.

## Build commands

Primary workflow:

```bash
bun run build
```

This delegates to:

```bash
make -C dev build
```

Useful commands:

```bash
bun run make:install
bun run make:cli
bun run make:wasm
bun run build:dist
```

Equivalent Make targets (under `dev/`):

- `make -C dev install` → `cargo update`
- `make -C dev cli` → builds release binary and installs local `matec`
- `make -C dev wasm` → builds and emits `dev/wasm/mate.js` + `dev/wasm/mate.wasm`
- `make -C dev build` → runs `cli` and `wasm`

## Notes

- `README.md` is intentionally package-user focused (published npm docs).
- Keep implementation/development details here to avoid mixing audiences.
