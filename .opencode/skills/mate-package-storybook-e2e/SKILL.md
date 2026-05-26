---
name: mate-package-storybook-e2e
description: Update Storybook stories and E2E runner tests
metadata:
  author: Walter Zalazar
---

## What I do
- Update stories in `tests/src/**/*.stories.js`
- Adjust Storybook config in `tests/.storybook/*`
- Keep stories aligned with fixtures
- Enforce validation: if a story/test-related change is made, run E2E checks before finishing

## Test policy (mandatory)
- Any change that affects stories, Storybook config, rendering behavior, interactions, or fixtures MUST be validated with E2E.
- Preferred command (self-contained):
  - `bun run test:ci`
- Alternative flow (only if Storybook is already running on `:6006`):
  - `bun run test:e2e`
- If E2E fails, do not mark work as done until failures are resolved.
- Report the exact command executed and pass/fail outcome.

## When to use me
Use this for Storybook and E2E changes. Always validate with E2E before closing the task.
