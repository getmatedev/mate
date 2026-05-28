---
name: mate-memory-keeper
description: >
  Persist and retrieve project memory from vault docs, features, and memory notes.
  Trigger: after relevant decisions/bugfixes/discoveries, or when user asks to remember/recall prior work.
license: MIT
metadata:
  author: Walter Zalazar
  version: "1.2"
---

## When to Use

- After finishing meaningful work that should be remembered.
- When a behavior decision, bugfix root cause, or convention changes.
- When user asks to recall prior work, decisions, or context.

## Memory Sources

- `vault/docs/` -> current truth and stable decisions.
- `vault/features/` -> execution timeline and checklist traceability.
- `vault/memory/inbox.md` -> quick capture before promotion.

## Obsidian MCP Policy

- Treat the repository `vault/` folder as the Obsidian vault root.
- Read order for recall:
  1. `vault/docs/`
  2. `vault/features/`
  3. `vault/memory/inbox.md`
- Write order for persistence:
  1. Behavior/policy decisions -> `vault/docs/`
  2. Execution traceability -> active `vault/features/<id>/checklist.md`
  3. Fast temporary capture -> `vault/memory/inbox.md`
- Prefer update-in-place for evolving topics instead of creating duplicate notes.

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

## Classification Decision Tree

Use this routing before writing:

1. Is it a stable project rule, contract, or decision?
   - Write/update under `vault/docs/`.
2. Is it progress evidence tied to tasks/commits?
   - Update `vault/features/<id>/checklist.md`.
3. Is it useful but still uncertain or temporary?
   - Append to `vault/memory/inbox.md` and add `Related:` targets.

Never duplicate the same fact across all three layers.

## Smart Retrieval Strategy

When user asks to remember/recall:

1. Identify intent keywords (`decision`, `why`, `how we solved`, feature id, file path).
2. Search in this order:
   - `vault/docs/` for current truth,
   - `vault/features/` for historical rationale,
   - `vault/memory/inbox.md` for recent uncategorized context.
3. If docs and checklist disagree, answer from `vault/docs/` and mention drift explicitly.
4. Return compact synthesis plus clickable file paths.

## Write Protocol

For every relevant completion event:

1. Capture exactly one atomic fact.
2. Use this mini-template:

```md
What:
Why:
Where:
Learned:
```

3. If topic already exists, update in place.
4. If topic is new, create a clearly named section/note.
5. If uncertainty remains, park in `vault/memory/inbox.md` with explicit promotion target.

## Mandatory Task-Close Relation Pass

After finishing any task, run this mandatory pass before ending the response:

1. Re-read what was captured in this task (`What/Why/Where/Learned`).
2. Find related existing notes in `vault/docs/`, `vault/features/`, and `vault/memory/inbox.md`.
3. Add explicit links in both directions when relevant:
   - In the new/updated entry, add `Related: [[path-or-note]]`.
   - In the related note, add a backlink to the new/updated entry.
4. If no strong relation exists, add `Related: none (checked)`.
5. Only then consider memory persistence complete.

Relation quality rules:

- Link by concept, decision lineage, shared files, or same root cause.
- Prefer updating existing notes over creating parallel duplicates.
- Keep links specific and minimal (high-signal only).

## Retrieval Workflow

1. Search `vault/docs/` first.
2. Search `vault/features/` for timeline and commit evidence.
3. Use `vault/memory/inbox.md` only for recent uncategorized context.
4. Return short answer with exact file references.

## Output Contract

- `Context`: one paragraph with the key remembered fact.
- `Evidence`: 1-3 file paths.
- `Next`: optional action to keep memory consistent.

## Quality Rules

- Never store secrets or credentials in memory notes.
- Keep entries in English for repository-facing artifacts.
- Keep each capture atomic: one decision or one bugfix per entry.
- If docs and feature history conflict, treat `vault/docs/` as current truth and log a follow-up in the related checklist.

## Anti-Patterns

- Do not write long narrative logs in memory files.
- Do not store ephemeral terminal noise as memory.
- Do not create duplicate notes for the same evolving decision.
- Do not mark assumptions as facts without evidence path.

## Commands

```bash
# Search decisions
rg "<keyword>" vault/docs vault/features vault/memory

# Review latest feature checklist updates
git log --oneline -- vault/features
```
