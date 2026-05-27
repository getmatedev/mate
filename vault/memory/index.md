# Mate Memory Index

This vault uses repository files as the long-term memory source for LLM workflows.

## Memory Layers

- `vault/docs/` -> normative decisions, specs, and stable project rules.
- `vault/features/` -> execution history, checklists, and commit traceability.
- `vault/memory/inbox.md` -> quick captures before they are promoted to `vault/docs/` or `vault/features/`.

## Operating Rule

1. Read from `vault/docs/` first for current truth.
2. Read `vault/features/` for implementation history and rationale timeline.
3. Write new decisions into `vault/docs/`.
4. Write execution evidence into the active `vault/features/<id>/checklist.md`.

## Canonical Entry Points

- `vault/docs/language/mate-spec/README.md`
- `vault/docs/release/runtime-distribution.md`
- `vault/features/007-mate-language-audit-skills/checklist.md`
- `vault/features/006-compiler-dist-dev-unification/checklist.md`

## Metadata Convention

Use this frontmatter in notes created for memory:

```yaml
---
type: decision | execution | context
project: mate
status: active | superseded | draft
updated_at: YYYY-MM-DD
tags: [decision, feature, traceability]
---
```

## Promotion Rule

- If a note changes the behavior contract, move it to `vault/docs/`.
- If a note only records implementation progress, keep it in `vault/features/`.
