# 007-mate-language-audit-skills Checklist

## Git Setup
- [x] F0. Create feature folder `features/007-mate-language-audit-skills/` and branch `feature/mate-language-audit-skills` before starting implementation
  - Created: 2026-05-26T20:35:51Z
  - Commits: 5b1aef1
- [x] F0.1 Commit this checklist as baseline with clean subject + footers (`Feature: mate-language-audit-skills`, `Checklist: setup`)
  - Created: 2026-05-26T20:35:51Z
  - Commits: 5b1aef1, 1e7fc80, 82ddbe7

## Scope
- [x] F1. Define Mate language spec structure and acceptance criteria for language behavior
  - Created: 2026-05-26T20:35:51Z
  - Commits: f791637, 83b9984, 3112899, 0244fdf
- [x] F2. Define feature boundaries and severity contract for `mate-component-auditor`
  - Created: 2026-05-26T20:35:51Z
  - Commits: 12b1e0a, 0244fdf

## Implementation
- [x] F3. Create `mate-language-foundation` skill with rules for state, effects, template, and lifecycle
  - Created: 2026-05-26T20:35:51Z
  - Commits: 24f55af
- [x] F4. Create `mate-spec-governance` skill to manage spec evolution and expected/current/gap decisions
  - Created: 2026-05-26T20:35:51Z
  - Commits: cd9e8bf
- [x] F5. Create `mate-component-auditor` skill to run setup, AST/captures, compile output, and view checks
  - Created: 2026-05-26T20:35:51Z
  - Commits: 28d1229
- [x] F12. Add reusable skill assets/templates for governance and auditor reports
  - Created: 2026-05-26T21:04:43Z
  - Commits: d01df1b

## Verification
- [x] F6. Add/adjust tests or fixtures proving documented Mate behavior and known gaps
  - Created: 2026-05-26T20:35:51Z
  - Commits: d0a2272
- [x] F7. Validate skill command flow against local CLI constraints (`mate view` vs `mate preview`)
  - Created: 2026-05-26T20:35:51Z
  - Commits: c65bb25, 51b76b2
- [x] F13. Enforce project-local Mate CLI usage in auditor skill commands and evidence policy
  - Created: 2026-05-26T21:12:46Z
  - Commits: 266fb88, b6e18fe, 1da1629

## Documentation
- [x] F8. Create language spec docs under `docs/language/mate-spec/` (README, state, template, known-gaps)
  - Created: 2026-05-26T20:35:51Z
  - Commits: da8c79a
- [x] F9. Register new skills in repository `AGENTS.md`
  - Created: 2026-05-26T20:35:51Z
  - Commits: fd27e45

## Completion
- [x] F10. Final pass, traceability check, and mark feature complete
  - Created: 2026-05-26T20:35:51Z
  - Commits: edd9ec9
- [x] F11. Create GitHub pull request after checklist completion
  - Created: 2026-05-26T20:35:51Z
  - Commits: c0d456e, 6fe4d50

## Progress Log
- 2026-05-26T20:36:32Z — F0 — 5b1aef1 — Feature folder + branch + checklist baseline created
- 2026-05-26T20:36:32Z — F0.1 — 5b1aef1 — Baseline commit created with required footers
- 2026-05-26T20:45:54Z — F0.1 — 1e7fc80 — Added baseline traceability details
- 2026-05-26T20:45:54Z — F0.1 — 82ddbe7 — Fixed checklist traceability formatting
- 2026-05-26T20:48:02Z — F1 — f791637 — Defined initial Mate language spec structure and behavior contract
- 2026-05-26T20:49:19Z — F1 — 83b9984 — Updated checklist status and progress for spec baseline
- 2026-05-26T20:49:19Z — F1 — 3112899 — Adjusted checklist semantics to keep F8 pending for strict traceability
- 2026-05-26T20:49:19Z — F2 — 12b1e0a — Defined auditor severity contract and linked it in language spec
- 2026-05-26T20:50:00Z — F2 — 0244fdf — Advanced checklist state and completed scope items
- 2026-05-26T20:50:00Z — F3 — 24f55af — Added mate-language-foundation skill with language contract and evidence map
- 2026-05-26T20:51:05Z — F3 — 7e2aae3 — Recorded F3 completion and moved execution to F4
- 2026-05-26T20:51:05Z — F4 — cd9e8bf — Added mate-spec-governance skill
- 2026-05-26T20:51:05Z — F5 — 28d1229 — Added mate-component-auditor skill with strict audit pipeline
- 2026-05-26T20:54:09Z — F5 — 11d15b8 — Recorded F4/F5 completion and transitioned to verification stage
- 2026-05-26T20:54:09Z — F6 — d0a2272 — Added for-of fixture/test and documented compiler behavior gap
- 2026-05-26T20:54:09Z — F7 — c65bb25 — Verified command semantics (`mate preview` rejects file input, `mate view` accepts `.mate`)
- 2026-05-26T20:55:45Z — F7 — 51b76b2 — Aligned F7 commit references to strict traceability
- 2026-05-26T20:55:45Z — F8 — da8c79a — Tagged initial language spec baseline draft
- 2026-05-26T20:55:45Z — F9 — fd27e45 — Registered new local skills in AGENTS.md
- 2026-05-26T20:56:24Z — F10 — edd9ec9 — Completed final traceability sweep and prepared PR creation stage
- 2026-05-26T21:05:32Z — F12 — d01df1b — Added reusable auditor and governance templates and wired them into skills
- 2026-05-26T21:13:26Z — F13 — 266fb88 — Enforced project-local Mate CLI command policy in auditor workflow
- 2026-05-26T21:16:05Z — F13 — b6e18fe — Switched local CLI helper alias from `LOCAL_MATE` to `MATEL`
- 2026-05-26T21:16:57Z — F13 — 1da1629 — Switched local CLI helper alias to lowercase `matel`
- 2026-05-27T13:57:25Z — F11 — 6fe4d50 — Synced with main, fixed test gate, and opened PR `#66`

## Notes
- Keep exactly one item as `[~]` during execution.
- Do not mark `[x]` without implementation and `Commits:` references.
- Related: [[docs/obsidian-memory-workflow]], [[memory/inbox]]
