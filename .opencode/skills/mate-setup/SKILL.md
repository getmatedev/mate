---
name: mate-setup
description: Rebuild affected packages and generated artifacts after cross-package changes
metadata:
  author: Walter Zalazar
---

## What I do
- Run `bun run setup -- --yes` to regenerate core artifacts needed by dependent packages
- Rebuild only affected workspaces when a narrower rebuild is enough
- Keep source/generated boundaries explicit (`dev/src` source, `dist` artifacts)

## Dependency map (workspace)
- `@getmate/tree-sitter-mate` -> used by `@getmate/mate`, `@getmate/playground`, `@getmate/highlighter`
- `@getmate/compiler` -> used by `@getmate/mate`
- `@getmate/mate` -> used by `@getmate/playground`, `@getmate/vite-plugin`, `@getmate/jest-transformer`
- `@getmate/playground` -> used by `@getmate/storybook-playground-addon`

## Rebuild policy
- If change impacts grammar/parser/compiler internals or shared runtime contracts, run:
  - `bun run setup -- --yes`
- If change is package-local and does not alter cross-package contracts, run targeted builds:
  - `bun run --filter <workspace> build`
- Never hand-edit generated outputs in `dist/**`; regenerate via scripts.

## When to use me
Use this when an agent changes code that can affect other packages and needs artifact consistency before tests/PR.

Recommended commands:
- `bun run setup -- --yes`
- `bun run test:ci`
