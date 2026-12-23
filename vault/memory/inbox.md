# Memory Inbox

Use this file for fast captures from MCP or agent runs.

When an item becomes stable:

- Move decision-level content to `vault/docs/`.
- Move execution-level content to `vault/features/<id>/checklist.md`.

---

## Template

```md
## YYYY-MM-DD - Short title
Type: decision | execution | context
Source: agent | manual
Related: vault/docs/path.md, vault/features/xxx/checklist.md

What:
Why:
Where:
Learned:
```

## 2026-05-27 - Forced memory sync command and relation pass
Type: decision
Source: agent
Related: [[docs/memory/README]], [[docs/obsidian-memory-workflow]], [[features/007-mate-language-audit-skills/checklist]]

What: Added a dedicated `/mate-memory` command and made task-close relation linking mandatory in the memory keeper workflow.
Why: The session required a way to force synchronization and consistently generate relationships across memory notes.
Where: `.opencode/commands/mate-memory.md`, `.opencode/skills/mate-memory-keeper/SKILL.md`, `AGENTS.md`.
Learned: Explicit bidirectional links reduce memory drift and make retrieval more reliable.

## 2026-12-23 - Capture verifier exit-status follow-up
Type: context
Source: agent
Related: [[features/009-public-alpha/checklist]]

What: The existing highlighter capture verifier sets `process.exitCode = 1` on failure but its `finally` block unconditionally calls `process.exit(0)`.
Why: Source inspection during alpha CI verification found that this wrapper can mask a failed capture comparison; a successful job exit alone is insufficient evidence for this specific check.
Where: `packages/highlighter/scripts/verify-captures.js:46-51`.
Learned: Preserve the failure exit status in a follow-up and verify failure propagation before relying on this wrapper as a release gate. No failure-path execution was performed in this continuation.
