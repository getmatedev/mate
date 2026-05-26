---
name: mate-pull-request
description: >
  Enforce PR governance for this repository (labels, release-safe checks, and pre-PR test gate).
  Trigger: When creating or updating a pull request, preparing branch-for-review, or validating PR metadata.
license: Apache-2.0
metadata:
  author: Walter Zalazar
  version: "1.2"
---

## When to Use

- When opening a PR from this repository
- When fixing PR validation failures (missing label)
- When generating PR body/title with Angular convention + required metadata

## Critical Patterns

- PR MUST include exactly one type label.
- Use existing repo labels when `type:*` labels do not exist.
- Title SHOULD follow Angular style (`feat:`, `fix:`, `chore:`, etc.).
- If release automation changes are included, mention rollout/verification steps in test plan.
- Before opening the PR, run the required test precheck commands and report outcomes.
- Never compose PR bodies or comments with inline `"...\n..."` strings; use heredoc/body-file so GitHub renders real newlines.

## Pre-PR Test Gate

Run the full test gate before any push/PR update:

1. `bun run test:ci`
2. `bun run --filter @getmate/tree-sitter-mate test`
3. `bun run --filter @getmate/highlighter test`

Policy:

- If any command fails, do not push and do not open/update the PR until failures are resolved.
- In PR `## Test Plan`, include the exact commands executed and their pass/fail status.

## Label Mapping

| Conventional type | Preferred label | Fallback if repo lacks `type:*` |
|---|---|---|
| `feat` | `type:feature` | `enhancement` |
| `fix` | `type:bug` | `bug` |
| `docs` | `type:docs` | `documentation` |
| `chore` | `type:chore` | `enhancement` |
| `refactor` | `type:refactor` | `enhancement` |
| `perf` | `type:feature` | `enhancement` |
| `test` | `type:chore` | `enhancement` |
| `ci` | `type:chore` | `enhancement` |
| `build` | `type:chore` | `enhancement` |

## PR Body Minimum

```md
## Summary
- ...

## Test Plan
- [x] ...
```

## Commands

```bash
# Create PR
gh pr create --base main --head <branch> --title "chore(scope): summary" --body "$(cat <<'EOF'
## Summary
- ...

## Test Plan
- [x] ...
EOF
)"

# Comment on PR (preserve markdown line breaks)
gh pr comment <pr-number> --body-file - <<'EOF'
## Summary
- ...

## Validation
- ...
EOF

# Add label
gh pr edit <pr-number> --add-label "enhancement"

# Verify labels available
gh label list

# Required pre-push / pre-PR tests
bun run test:ci
bun run --filter @getmate/tree-sitter-mate test
bun run --filter @getmate/highlighter test
```
