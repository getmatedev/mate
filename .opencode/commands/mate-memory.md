---
description: Force memory synchronization with relation linking across vault notes.
---

Run a forced memory update pass for the current work session.

## Goal

Persist high-signal knowledge and create explicit links between related notes.

## Sources

1. `vault/docs/` (current truth)
2. `vault/features/` (execution traceability)
3. `vault/memory/inbox.md` (temporary captures)

## Required Flow

1. Collect session facts using atomic template:

```md
What:
Why:
Where:
Learned:
```

2. Classify each fact:
   - Stable decision/policy -> `vault/docs/`
   - Task/commit evidence -> active `vault/features/<id>/checklist.md`
   - Uncertain/temporary -> `vault/memory/inbox.md`

3. Relation pass (mandatory):
   - Find related notes by concept, decision lineage, shared files, or root cause.
   - Add `Related: [[...]]` links in the updated entry.
   - Add backlinks in each related note when missing.
   - If none found, write `Related: none (checked)`.

4. Drift check:
   - If `vault/docs/` and `vault/features/` disagree, keep `vault/docs/` as truth.
   - Record a follow-up in the feature checklist.

## Output Contract

- `Updated:` files modified
- `Linked:` new relations created
- `Drift:` conflicts found (or `none`)
- `Next:` optional promotion/follow-up action

## Example Prompt

`Force memory sync for this task, update docs/checklist/inbox as needed, and create Related links both ways.`
