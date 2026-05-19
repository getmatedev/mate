---
name: pr-precheck-tests
description: Run full test suite before PR creation
---

## What I do
- Run `bun run test:unit`
- Run `bun run test:e2e`
- Run `bun run --filter @getmate/tree-sitter-mate test`

## When to use me
Use this right before creating a PR to ensure tests pass.
