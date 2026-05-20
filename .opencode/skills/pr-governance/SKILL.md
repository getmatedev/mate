---
name: pr-governance
description: >
  Enforce PR governance for this repository (issue linkage, labels, and release-safe checks).
  Trigger: When creating or updating a pull request, preparing branch-for-review, or validating PR metadata.
license: Apache-2.0
metadata:
  author: Walter Zalazar
  version: "1.0"
---

## When to Use

- When opening a PR from this repository
- When fixing PR validation failures (missing issue or label)
- When generating PR body/title with Angular convention + required metadata

## Critical Patterns

- PR body MUST include `Closes #<issue-number>` (or `Fixes` / `Resolves`).
- PR MUST include exactly one type label.
- Use existing repo labels when `type:*` labels do not exist.
- Title SHOULD follow Angular style (`feat:`, `fix:`, `chore:`, etc.).
- If release automation changes are included, mention rollout/verification steps in test plan.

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
Closes #123

## Summary
- ...

## Test Plan
- [x] ...
```

## Commands

```bash
# Create PR
gh pr create --base main --head <branch> --title "chore(scope): summary" --body "$(cat <<'EOF'
Closes #123

## Summary
- ...

## Test Plan
- [x] ...
EOF
)"

# Add label
gh pr edit <pr-number> --add-label "enhancement"

# Verify labels available
gh label list
```
