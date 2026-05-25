---
name: parser-rust
description: Work on the Rust parser under packages/compiler/dev/src
---

## What I do
- Change code under `packages/compiler/dev/src/**/*`
- Follow existing visitor and traversal patterns
- Prefer `anyhow::Result` and `?` for error propagation

## When to use me
Use this for Rust parser updates. Recommend running:
- `make cli -C packages/compiler`
- `make wasm -C packages/compiler`
