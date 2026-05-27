---
name: mate-code-reviewer
description: Validate that a generated feature follows the full mate checklist flow
metadata:
  author: Walter Zalazar
---

## What I do
- Review a feature checklist and related commits against `mate-feature-checklist-flow`
- Validate branch, checklist status, commit traceability, and test coverage evidence
- Flag missing requirements and return exact fixes to close gaps

## Review Contract
- Use `.opencode/skills/mate-feature-checklist-flow/SKILL.md` as source of truth.
- Verify the feature folder format is `vault/features/NNN-<feature-slug>/checklist.md`.
- Verify all checklist items are `[x]` and each has `Created:` and `Commits:` lines.
- Verify `## Progress Log` exists, is chronological, and references real commit SHAs.
- Verify commits use conventional subject + footers:
  - `Feature: <feature>`
  - `Checklist: <ID>`
- Verify required tests were planned and executed (unit, border, e2e when applicable).
- Verify feature tests are wired in CI, or an explicit CI wiring task exists and is completed.
- Verify a PR was created after checklist completion and include PR URL in the report.

## Output Format
- `Status`: pass | fail
- `Checklist`: feature path reviewed
- `Findings`: bullet list with severity (`critical`, `major`, `minor`) and file references
- `Missing`: concrete actions to satisfy the flow
- `Evidence`: commands/log snippets used to validate conclusions

## When to use me
Use this for `/mate-review` after generating or updating any feature checklist workflow.
