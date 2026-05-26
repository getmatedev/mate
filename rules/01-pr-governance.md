# PR Governance Rule

All pull requests in this repository must follow these requirements:

1. Add exactly one PR type label.
    - Preferred: `type:*` label family.
    - Fallback: repository default labels when `type:*` labels are unavailable.
2. Use Angular-style PR title format:
    - `feat: ...`, `fix: ...`, `chore: ...`, `docs: ...`, etc.
3. PR body must include at least:
   - `## Summary`
   - `## Test Plan`
4. When preparing or editing a PR, run both local skills:
    - `pr-angular`
    - `pr-governance`
