---
name: mate-memory-keeper
description: >
  Persist and retrieve project memory from vault docs, features, and memory notes.
  Trigger: after relevant decisions/bugfixes/discoveries, or when user asks to remember/recall prior work.
license: MIT
metadata:
  author: Walter Zalazar
  version: "1.0"
---

## When to Use

- After finishing meaningful work that should be remembered.
- When a behavior decision, bugfix root cause, or convention changes.
- When user asks to recall prior work, decisions, or context.

## Memory Sources

- `vault/docs/` -> current truth and stable decisions.
- `vault/features/` -> execution timeline and checklist traceability.
- `vault/memory/inbox.md` -> quick capture before promotion.

## Capture Rules

- Save only high-signal facts:
  - decisions with rationale,
  - bugfixes with root cause,
  - non-obvious discoveries,
  - user preferences that affect implementation.
- Use concise structure:
  - `What`
  - `Why`
  - `Where`
  - `Learned` (optional)
- Promote durable decisions into `vault/docs/`.
- Keep implementation traceability in `vault/features/<id>/checklist.md`.

## Retrieval Workflow

1. Search `vault/docs/` first.
2. Search `vault/features/` for timeline and commit evidence.
3. Use `vault/memory/inbox.md` only for recent uncategorized context.
4. Return short answer with exact file references.

## Output Contract

- `Context`: one paragraph with the key remembered fact.
- `Evidence`: 1-3 file paths.
- `Next`: optional action to keep memory consistent.

## Commands

```bash
# Search decisions
rg "<keyword>" vault/docs vault/features vault/memory

# Review latest feature checklist updates
git log --oneline -- vault/features
```
