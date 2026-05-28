# Obsidian Memory Workflow

This repository can be opened directly as an Obsidian vault and used as LLM memory.

## Vault Setup

1. In Obsidian, open `/Users/walter/Documents/getmate/mate` as a vault.
2. In the MCP client, configure the vault path to the same folder.
3. Verify MCP can list, search, and read notes.

## Retrieval Flow (before answering)

1. Search in `vault/docs/` for current decisions.
2. Search in `vault/features/` for timeline and commit evidence.
3. Read only top relevant notes and summarize into model context.

## Write Flow (after work)

1. If behavior or policy changed, update `vault/docs/`.
2. If tasks/progress changed, update the active `vault/features/<id>/checklist.md`.
3. If uncertain, capture first in `vault/memory/inbox.md` and promote later.

## Suggested Search Queries

- `mate-spec`
- `checklist`
- `known-gaps`
- feature id such as `007`

## Forced Sync Command

Use `/mate-memory` to force a synchronization pass when you need explicit persistence and relation linking after a task.

Required behavior:

1. Capture atomic facts (`What/Why/Where/Learned`).
2. Classify each fact into docs/features/inbox.
3. Run a mandatory relation pass with bidirectional links.
4. Run drift check (`docs` wins over `features` when conflict exists).

Related: [[docs/memory/README]], [[memory/inbox]], [[features/007-mate-language-audit-skills/checklist]]

## Non-Goals

- Do not duplicate the same decision in both `vault/docs/` and `vault/features/`.
- Do not treat `vault/memory/inbox.md` as source of truth.
