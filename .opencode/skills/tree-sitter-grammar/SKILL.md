---
name: tree-sitter-grammar
description: Edit and validate the Mate tree-sitter grammar
---

## What I do
- Update `packages/tree-sitter-mate/grammar/grammar.js` and `packages/tree-sitter-mate/grammar/queries/*`
- Keep rule composition consistent with existing JavaScript/Mustache mixing
- Avoid touching generated artifacts unless the build/sync steps are run

## When to use me
Use this for any changes to the grammar or queries. Recommend running:
- `bun run --filter @getmate/tree-sitter-mate test`
