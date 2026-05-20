# PR Governance Rule

All pull requests in this repository must follow these requirements:

1. Include issue linkage in the PR body using one of:
   - `Closes #<issue-number>`
   - `Fixes #<issue-number>`
   - `Resolves #<issue-number>`
2. Add exactly one PR type label.
   - Preferred: `type:*` label family.
   - Fallback: repository default labels when `type:*` labels are unavailable.
3. Use Angular-style PR title format:
   - `feat: ...`, `fix: ...`, `chore: ...`, `docs: ...`, etc.
4. When preparing or editing a PR, run both local skills:
   - `pr-angular`
   - `pr-governance`
