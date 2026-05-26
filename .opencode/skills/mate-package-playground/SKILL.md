---
name: mate-package-playground
description: Work on @getmate/playground UI and package behavior with clear source/dist boundaries
metadata:
  author: Walter Zalazar
---

## What I do
- Update source code under `packages/playground/src/**/*`
- Preserve existing visual language and component patterns
- Keep desktop and mobile behavior stable
- Keep public usage aligned with `packages/playground/README.md` (`createPlayground` API)

## Repository boundaries
- Edit source files in:
  - `packages/playground/src/**`
  - `packages/playground/package.json`
  - `packages/playground/vite.config.js`
- Do not hand-edit generated outputs in:
  - `packages/playground/dist/**`

## Validation focus
- Verify development flow still runs for manual UI checks
- Verify package build still succeeds for published artifact generation

## When to use me
Use this for any `@getmate/playground` change (UI, editor integrations, runtime behavior, or packaging).

Recommended commands:
- `bun run --filter @getmate/playground dev`
- `bun run --filter @getmate/playground build`
