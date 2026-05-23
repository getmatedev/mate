---
name: feature-checklist-flow
description: >
  Execute feature checklists under features/* and enforce progress tracking with git commits.
  Trigger: when implementing a feature checklist or when progress must be linked to commit messages.
license: MIT
metadata:
  author: Walter Zalazar
  version: "1.0"
---

## When to Use

- Working from `features/<feature>/checklist.md`
- Delivering features in incremental commits
- Needing strict traceability from checklist item to commit

## Critical Patterns

- `features/<feature>/checklist.md` is the source of truth.
- Create a dedicated git branch before starting checklist execution.
- Commit the checklist as the first commit on that branch (`F0` baseline commit).
- Continue execution automatically until the checklist is fully completed.
- Do not pause after each commit unless a real blocker appears or the user explicitly asks to stop.
- Plan tests before implementation for each checklist item.
- Include border/edge cases when behavior has boundaries, parsing, limits, or error branches.
- Apply TDD by default: start with failing tests (red), implement minimal code, then pass tests (green).
- Keep exactly one item `in_progress` at a time.
- Mark an item done only after implementation and commit succeed.
- Every implementation commit must reference the checklist item ID.
- Never batch-mark incomplete items as done.

## Execution Policy

- Run in autopilot mode: continue item-by-item until all checklist items are `[x]`.
- Stop only when one of these conditions is met:
  1. Hard blocker (missing secret/credential, destructive decision requiring user approval, or critical ambiguity).
  2. User explicitly asks to stop.
- If blocked, report:
  - exact blocker,
  - workaround attempts already made,
  - recommended default path to resume.

## Done Criteria

- A feature is done only when:
  - all checklist items are `[x]`,
  - every `[x]` item includes a `Commits:` reference line,
  - required tests are green,
  - feature tests are included in CI (or a checklist task is added to include them),
  - progress log entries include commit SHAs.
- When all checklist items are complete, create the GitHub pull request for the feature branch.

## CI Coverage Rule

- For every new test added in a feature, verify whether it runs in CI workflows.
- If tests are not covered by CI, add an explicit checklist task to wire them into CI before closing the feature.
- In the final report, state exactly which commands are executed by CI for this feature.

## Pull Request Rule

- After checklist completion, open a PR from `feature/<feature-name>` to the repository default base branch.
- PR title and body must summarize scope, test evidence, and checklist completion.
- Include the checklist path in the PR body (for traceability).
- Return the PR URL in the final report.

## Test Planning Contract

Before coding each item, define test coverage in this order:

1. Unit tests for core logic and error handling.
2. Border/edge tests for limits and invalid inputs.
3. E2E tests for user-visible behavior and integration flow.

Add test subtasks under the active checklist item when needed:

- `F5.1 Unit tests`
- `F5.2 Border tests`
- `F5.3 E2E tests`

Acceptance rule: do not move an item to `[x]` until required test levels are green.

## Checklist Contract

Use stable IDs in each task:

- [ ] F1. Task title
- [ ] F2. Task title

Status semantics:

- `[ ]` pending
- `[~]` in progress
- `[x]` done

Commit traceability per completed item:

- Every `[x]` item must include commit references.
- Add a `Commits:` line directly under the checklist item.
- Preferred format:

```md
- [x] F14. Add CLI tests for parsing, routing, and run output behavior.
  - Commits: e247208, e494fa4, e426d6c
```

- Range format is allowed when it is clearer:

```md
  - Commits: c13b5b0..e426d6c
```

- Do not mark an item as done unless its `Commits:` references are present.

If IDs are missing, add `F1..Fn` before starting work and do not renumber later.

## Commit Message Convention

Use clean conventional commits. Keep the subject readable and move checklist linkage to commit footers.

`type(scope): <short title>`

Examples:

- `feat(cli): add mate run stdout output`
- `feat(cli): implement mate preview command`
- `docs(features): update developer environment checklist`

Required commit footers for traceability:

`Feature: <feature>`
`Checklist: <ID>`

Example:

```text
feat(cli): add mate run stdout output

Feature: developer-enviroment
Checklist: F6
```

For large tasks, split with sub-ids:

- `Checklist: F3.1`
- `Checklist: F3.2`

Initial branch baseline commit example:

- `chore(features): initialize checklist baseline`

Baseline commit footers:

`Feature: <feature>`
`Checklist: setup`

## Execution Workflow

1. Create branch: `feature/<feature-name>` (or `feat/<feature-name>` if repo convention requires it).
2. Create or update `features/<feature>/checklist.md` with stable IDs and `F0` git setup task.
3. Commit checklist baseline as first branch commit (`F0`).
4. Pick next pending item.
5. Mark it `[~]`.
6. Plan tests for the item (unit, border, e2e as applicable).
7. Write failing tests first (red).
8. Implement minimal required changes.
9. Run tests until all planned tests pass (green).
10. Commit with clean subject and include `Feature` + `Checklist` footers.
11. Mark item `[x]` and append progress log entry.
12. Verify that newly added tests are executed in CI (or add CI wiring task and implement it).
13. Repeat until checklist is complete.

## Progress Log Footer

Append this section at the end of checklist files:

```md
## Progress Log
- YYYY-MM-DD — F1 — <commit-sha> — <result>
```

## Commands

```bash
git checkout -b feature/<feature-name>
git add features/<feature>/checklist.md
git commit -m "chore(features): initialize checklist baseline" -m "Feature: <feature>" -m "Checklist: setup"
git status
git diff
git add <files>
git commit -m "feat(cli): <title>" -m "Feature: <feature>" -m "Checklist: F1"
git log --oneline --grep "Checklist: F1"
```

## Resources

- **Template**: `assets/checklist-template.md`
