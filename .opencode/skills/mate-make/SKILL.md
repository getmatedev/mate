---
name: mate-make
description: >
  Initialize and execute a feature checklist workflow from the current session plan.
  Trigger: when user says "/mate-make", "create feature from plan", "start checklist workflow", or asks to continue implementation from the active plan.
license: Apache-2.0
metadata:
  author: Walter Zalazar
  version: "1.0"
---

## When to Use

- User asks to start implementation from an agreed plan.
- User wants checklist-first execution with commit traceability.
- Session already has an implementation direction and needs operational kickoff.

## Critical Patterns

- Use `vault/features/<index>-<feature>/checklist.md` as the single source of truth.
- Keep feature folders indexed chronologically as `NNN-<feature-slug>`.
- If no checklist exists, create one from the session plan before coding.
- Ensure branch is `feature/<feature-slug>` before implementation.
- Keep exactly one checklist item in progress (`[~]`) at a time.
- Do not mark `[x]` without implementation + commit reference.
- Continue automatically item-by-item unless blocked by missing credential, destructive approval, or critical ambiguity.

## Execution Workflow

1. Inspect current branch and working tree.
2. Resolve feature slug:
   - Prefer explicit user name.
   - Otherwise infer from existing `vault/features/*` plan/checklist context.
3. Resolve feature index:
   - Read existing `vault/features/NNN-*` folders.
   - Pick next sequential 3-digit index.
4. Ensure branch exists: `feature/<feature-slug>`.
5. Ensure checklist exists at `vault/features/<index>-<feature-slug>/checklist.md`:
   - If missing, generate from active plan in session.
   - Include IDs `F0..Fn` and `## Progress Log`.
6. If baseline not committed, create `F0` baseline commit.
7. Pick next pending item, mark `[~]`, implement with tests-first when applicable.
8. Commit with conventional message + footers:
   - `Feature: <feature-slug>`
   - `Checklist: <ID>`
9. Mark item `[x]`, append `Commits:` reference, update progress log.
10. Repeat until checklist completion.

## Commands

```bash
git branch --show-current
git status --short
git checkout -b feature/<feature-slug>
```

## Resources

- **Checklist template**: `../mate-feature-checklist-flow/assets/checklist-template.md`
- **Workflow baseline**: `../mate-feature-checklist-flow/SKILL.md`
