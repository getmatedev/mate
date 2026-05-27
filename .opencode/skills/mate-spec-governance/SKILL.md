---
name: mate-spec-governance
description: Govern Mate language spec changes with expected/current/gap traceability before implementation updates
metadata:
  author: Walter Zalazar
---

## What I do
- Manage language behavior decisions as versioned spec updates
- Enforce `expected -> current -> gap -> action` for every semantic change
- Keep parser/compiler work aligned with approved language contracts

## Governance workflow
1. Locate affected rule in `vault/docs/language/mate-spec/*`.
2. Update rule intent (`expected`).
3. Record observed behavior (`current`) with evidence links.
4. If mismatch exists, append/update `known-gaps.md`.
5. Define implementation action and verification target.

## Required evidence
- At least one source from each relevant layer:
  - grammar (`packages/tree-sitter-mate/dev/grammar*.js`)
  - compiler behavior (`packages/compiler/dev/src/**` or snapshots)
  - tests/fixtures (`tests/src/**`)

## Change acceptance rules
- No grammar/compiler semantic change without spec diff.
- No spec assertion without evidence references.
- Gaps may be marked temporary only when an explicit follow-up task exists.

## Templates

Use this structure in spec updates:

```md
## Rule: <name>
- Expected:
- Current:
- Evidence:
  - path/to/file
- Gap:
- Next:
```

Reusable template:
- `assets/spec-rule-template.md`

## When to use me
Use this when defining, revising, or reviewing Mate language semantics or migration guarantees.
