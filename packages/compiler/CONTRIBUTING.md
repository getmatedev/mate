# Contributing to the compiler

Rust source is under `dev/src`; `dist`, `dev/wasm` and `dev/target` are generated.
Define language changes in `vault/docs/language/mate-spec` before implementing them.

From the repository root, with an approved build scope:

```bash
bun run doctor -- --yes
bun run setup -- --yes
cargo test --manifest-path packages/compiler/dev/Cargo.toml
node --test packages/compiler/test/runtime-api.test.js
bun run --filter @getmate/mate test
bun test scripts/release/runtime-package.test.ts
bun run test:ci
```

Use `bun run --filter @getmate/compiler make:wasm` and
`bun run --filter @getmate/compiler build:dist` for targeted regeneration. The
runtime API tests cover compilation, diagnostics, analysis, strict manifests and
native/WASM JSON parity. They also assemble an isolated Mate facade with the fresh
native binary to test `mate manifest`; workspace `vendor` files may be stale.

`manifest_mate` shares parsing, component validation and UTF-16 source facts with
analysis. Keep its schema contract in `vault/docs/language/component-manifest.md`
in sync. Additive wrapper methods need a corresponding C ABI export in `wasm.rs`
and `dev/Makefile`, plus runtime-package assembly coverage. Never infer evaluated
defaults, requiredness or emitted-event declarations from incomplete information.

The source-analysis API shares the parser and semantic diagnostics with compilation;
editor ranges are UTF-16, while compile diagnostics retain the existing source
coordinate contract. Partial editor facts must not be presented as complete types.

Changes to rendering or fixtures require real browser validation. Follow the root
AGENTS rules and PR gates; generated artifacts must come from the supported commands.
