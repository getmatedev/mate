# @getmate/compiler — Development (Rust/WASM)

This guide is for contributors working on the Rust compiler project inside the monorepo.

## Location

Run commands from:

```bash
packages/compiler
```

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
```

Equivalent Make targets:

- `make install` → `cargo update`
- `make cli` → builds release binary and installs local `mate`
- `make wasm` → builds and emits `wasm/mate.js` + `wasm/mate.wasm`
- `make build` → runs `make cli` and `make wasm`

## Notes

- `README.md` is intentionally package-user focused (published npm docs).
- Keep implementation/development details here to avoid mixing audiences.
