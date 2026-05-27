---
description: Review a generated feature against the mate checklist flow.
---

Run a strict compliance review for a feature checklist workflow.

## Policy Source

- Reviewer skill: `.opencode/skills/mate-code-reviewer/SKILL.md`
- Checklist flow source of truth: `.opencode/skills/mate-feature-checklist-flow/SKILL.md`

## What to review

1. Feature folder structure (`vault/features/NNN-<feature-slug>/checklist.md`).
2. Checklist status (`[x]` completion and one-item execution semantics).
3. Traceability (`Created:`, `Commits:`, and `## Progress Log`).
4. Commit messages (conventional subject + `Feature`/`Checklist` footers).
5. Test evidence (unit, border, e2e when applicable) and CI coverage.
6. PR creation after checklist completion.

## Required output

- `Status: pass|fail`
- `Findings:` with severity and file references
- `Missing:` concrete actions to fix gaps
- `Evidence:` commands/log references

## Example prompt

`Review vault/features/012-some-feature/checklist.md with mate-code-reviewer and report compliance.`
