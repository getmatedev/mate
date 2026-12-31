# Contributing to the compiler

Rust source is under `dev/src`; `dist`, `dev/wasm` and `dev/target` are generated.
Define language changes in `vault/docs/language/mate-spec` before implementing them.

From the repository root, with an approved build scope:

```bash
bun run doctor -- --yes
bun run setup -- --yes
cargo test --manifest-path packages/compiler/dev/Cargo.toml
node --test packages/compiler/test/runtime-api.test.js
bun run test:ci
```

Use `bun run --filter @getmate/compiler make:wasm` and
`bun run --filter @getmate/compiler build:dist` for targeted regeneration. The
runtime API tests cover compilation, diagnostics, analysis and native/WASM parity.

The source-analysis API shares the parser and semantic diagnostics with compilation;
editor ranges are UTF-16, while compile diagnostics retain the existing source
coordinate contract. Partial editor facts must not be presented as complete types.

Changes to rendering or fixtures require real browser validation. Follow the root
AGENTS rules and PR gates; generated artifacts must come from the supported commands.
