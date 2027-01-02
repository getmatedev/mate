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
native/WASM JSON parity, including read-only check reports and CLI exit codes. They
also assemble an isolated Mate facade with the fresh native binary to test file
checks and `mate manifest`; workspace `vendor` files may be stale.

`manifest_mate` shares parsing, component validation and UTF-16 source facts with
analysis. Keep its schema contract in `vault/docs/language/component-manifest.md`
in sync. Additive wrapper methods need a corresponding C ABI export in `wasm.rs`
and `dev/Makefile`, plus runtime-package assembly coverage. Never infer evaluated
defaults, requiredness or emitted-event declarations from incomplete information.

`diagnostics.rs` attaches typed codes and byte spans at validator failure sites;
`check.rs` projects full UTF-16 ranges without code generation. Keep legacy public
`Diagnostic` construction/display and editor analysis stable. Codes must never be
inferred from message text. The WASM check request is JSON-encoded to preserve NUL
for native validation; test both the real runtime and package-assembly cleanup paths.

`graph.rs` projects the same validated source tree into a conservative binding graph.
Source/snapshot fingerprints use the standard sha2 implementation; IDs are scoped
to a snapshot, not persistent identities across edits. Keep the graph schema in
`vault/docs/tooling/component-graph.md` synchronized. Test deterministic nodes/edges,
lexical shadowing, UTF-16 ranges, exact checker failures, NUL-safe transport and
native/Node/WASM/browser equality. The JS bridge shares allocation cleanup between
`check` and `graph`; native graph mode emits JSON only and never writes files.

`src/skills.json` selects canonical documentation sections; `src/build.rs` embeds
them using the pure `skills_bundle.rs` projection. Do not edit generated guidance
under Cargo's output directory. Tests compare complete sections, check embedded Mate
examples and require every current diagnostic code to be documented. Changes to
selected Markdown affect runtime artifacts and require regeneration/full CI.
Release builders stamp `MATE_RELEASE_VERSION` from preflight before native/WASM
compilation. Local builds without it are explicitly marked as development builds;
runtime environment variables and JS wrappers must not rewrite that identity.
Use a release-producing conventional commit when changed bundled content must ship;
ordinary release-record Markdown keeps the existing no-candidate publication policy.

`repair.rs` projects decisions from `ValidationDiagnostic`'s typed repair context.
Attach facts at the rule's origin, never recover them from message text or a valid
graph on invalid source. Preserve existing check/compile diagnostics and ordering.
Read-only plans carry source identity and explicit decisions, with no edit application.

The source-analysis API shares the parser and semantic diagnostics with compilation;
editor ranges are UTF-16, while compile diagnostics retain the existing source
coordinate contract. Partial editor facts must not be presented as complete types.

Changes to rendering or fixtures require real browser validation. Follow the root
AGENTS rules and PR gates; generated artifacts must come from the supported commands.
