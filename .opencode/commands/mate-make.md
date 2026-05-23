---
description: Create or continue a checklist-first feature workflow from the active session plan.
---

## Preflight

1. Check current branch and git status.
2. Detect whether `features/<feature-name>/checklist.md` already exists.
3. If feature name is not explicit, infer from active session context and existing `features/*` paths.

## Plan

1. Ensure branch is `feature/<feature-name>`.
2. Ensure checklist exists at `features/<feature-name>/checklist.md`.
3. If checklist is missing, generate it from the active plan discussed in this session.
4. If F0 baseline commit is missing, create it.
5. Continue checklist execution with one active item (`[~]`) at a time.

## Commands

- Reuse the local skill `mate-make` as the execution policy source:
  - `.opencode/skills/mate-make/SKILL.md`
- Enforce commit traceability:
  - Conventional commit subject
  - `Feature: <feature-name>` footer
  - `Checklist: <ID>` footer
- Never mark `[x]` without implementation + commit reference.

## Verification

1. Confirm branch name is `feature/<feature-name>`.
2. Confirm checklist file exists and contains stable IDs (`F0..Fn`).
3. Confirm exactly one item is `[~]` while executing.
4. Confirm each `[x]` item has a `Commits:` line.

## Summary

- Report feature name, checklist path, current item status, and last commit used for traceability.

## Next Steps

1. Continue next pending checklist item automatically unless blocked.
2. On completion, prepare PR with governance rules.
