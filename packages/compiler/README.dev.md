# @getmate/compiler — Development (Rust/WASM)

This guide is for contributors working on the Rust compiler project inside the monorepo.

## Location

Run commands from:

```bash
packages/compiler
```

## dist + dev philosophy

- `dist/` is the runtime distribution surface shipped to npm.
- `src/`, `wasm/`, `scripts/`, and tests are the development surface used to generate and validate `dist/`.
- `bun run build:dist` assembles runtime files from development artifacts.

## Build commands

Primary workflow:

```bash
bun run build
```

This delegates to:

```bash
make build
```

Useful commands:

```bash
bun run make:install
bun run make:cli
bun run make:wasm
bun run build:dist
```

Equivalent Make targets:

- `make install` → `cargo update`
- `make cli` → builds release binary and installs local `mate`
- `make wasm` → builds and emits `wasm/mate.js` + `wasm/mate.wasm`
- `make build` → runs `make cli` and `make wasm`

## Notes

- `README.md` is intentionally package-user focused (published npm docs).
- Keep implementation/development details here to avoid mixing audiences.
