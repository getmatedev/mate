---
name: release-sync
description: Sync generated artifacts after grammar or parser changes
---

## What I do
- Run sync/build steps before touching generated outputs
- Keep changes scoped to generated artifacts
- Ensure grammar/parser changes are reflected in outputs

## When to use me
Use this when grammar or parser changes require generated updates. Recommend running:
- `bun run sync`
