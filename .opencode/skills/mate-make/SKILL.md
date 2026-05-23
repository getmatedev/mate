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

- Use `features/<feature>/checklist.md` as the single source of truth.
- If no checklist exists, create one from the session plan before coding.
- Ensure branch is `feature/<feature-name>` before implementation.
- Keep exactly one checklist item in progress (`[~]`) at a time.
- Do not mark `[x]` without implementation + commit reference.
- Continue automatically item-by-item unless blocked by missing credential, destructive approval, or critical ambiguity.

## Execution Workflow

1. Inspect current branch and working tree.
2. Resolve feature name:
   - Prefer explicit user name.
   - Otherwise infer from existing `features/*` plan/checklist context.
3. Ensure branch exists: `feature/<feature-name>`.
4. Ensure checklist exists at `features/<feature-name>/checklist.md`:
   - If missing, generate from active plan in session.
   - Include IDs `F0..Fn` and `## Progress Log`.
5. If baseline not committed, create `F0` baseline commit.
6. Pick next pending item, mark `[~]`, implement with tests-first when applicable.
7. Commit with conventional message + footers:
   - `Feature: <feature-name>`
   - `Checklist: <ID>`
8. Mark item `[x]`, append `Commits:` reference, update progress log.
9. Repeat until checklist completion.

## Commands

```bash
git branch --show-current
git status --short
git checkout -b feature/<feature-name>
```

## Resources

- **Checklist template**: `../feature-checklist-flow/assets/checklist-template.md`
- **Workflow baseline**: `../feature-checklist-flow/SKILL.md`
