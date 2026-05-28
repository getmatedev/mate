# 008-mate-vscode-extension Checklist

## Git Setup
- [x] F0. Create feature folder `vault/features/008-mate-vscode-extension/` and branch `feature/mate-vscode-extension` before starting implementation
  - Created: 2026-05-27T00:00:00Z
  - Commits: dfce357
- [x] F0.1 Commit this checklist as baseline with clean subject + footers (`Feature: mate-vscode-extension`, `Checklist: setup`)
  - Created: 2026-05-27T00:00:00Z
  - Commits: dfce357

## Implementation
- [x] F1. Scaffold VSCode extension package (proposed: `packages/vscode-mate/`) with minimal manifest and activation entry
  - Created: 2026-05-27T00:00:00Z
  - Commits: 3a8c471
- [x] F2. Register Mate language metadata and editor behavior via `language-configuration.json`
  - Created: 2026-05-27T00:00:00Z
  - Commits: ab353b4
- [x] F3. Add TextMate grammar file `grammars/mate.tmLanguage.json` with baseline token scopes
  - Created: 2026-05-27T00:00:00Z
  - Commits: 1d1f32b
- [x] F4. Align grammar scope strategy with existing Mate highlighter semantics and known language constructs
  - Created: 2026-05-27T00:00:00Z
  - Commits: cd8a3e2
- [x] F5. Add representative `.mate` fixtures/samples for visual validation in VSCode Extension Host
  - Created: 2026-05-27T00:00:00Z
  - Commits: 417cc31, f1cee12

## Documentation & Verification
- [x] F6. Document local run/debug workflow and packaging notes for the VSCode extension
  - Created: 2026-05-27T00:00:00Z
  - Commits: 2465984
- [x] F7. Verify checklist traceability and finalize feature readiness for PR governance
  - Created: 2026-05-27T00:00:00Z
  - Commits: 9a005d8, 625c586, c4f0930, cb1c638, 1da7cb0, 67024c3

## Progress Log
- 2026-05-27T00:00:00Z - F0 - dfce357 - Initialized checklist and created feature folder/branch
- 2026-05-27T00:00:00Z - F0.1 - dfce357 - Baseline checklist commit created with required footers
- 2026-05-27T00:00:00Z - F1 - 3a8c471 - Added VSCode extension scaffold package and activation entry
- 2026-05-27T00:00:00Z - F2 - pending - Set language registration step as active item
- 2026-05-27T00:00:00Z - F2 - ab353b4 - Registered Mate language metadata and editor configuration
- 2026-05-27T00:00:00Z - F3 - pending - Set TextMate grammar creation as active item
- 2026-05-27T00:00:00Z - F3 - 1d1f32b - Added baseline TextMate grammar and linked it in extension manifest
- 2026-05-27T00:00:00Z - F4 - pending - Set grammar/highlighter alignment step as active item
- 2026-05-27T00:00:00Z - F4 - cd8a3e2 - Expanded scopes to align with keyword/tag/attribute/string/number/variable/property/operator/comment/punctuation semantics
- 2026-05-27T00:00:00Z - F5 - pending - Set VSCode visual fixtures as active item
- 2026-05-27T00:00:00Z - F5 - 417cc31 - Added representative Mate sample file for Extension Host visual checks
- 2026-05-27T00:00:00Z - F5 - f1cee12 - Corrected fixture syntax to valid Mate constructs from repository examples
- 2026-05-27T00:00:00Z - F6 - pending - Set extension documentation and local debug flow as active item
- 2026-05-27T00:00:00Z - F6 - 2465984 - Added package README with local debug and packaging notes
- 2026-05-27T00:00:00Z - F7 - pending - Set final traceability and PR readiness verification as active item
- 2026-05-27T00:00:00Z - F7 - 9a005d8 - Added repository rule requiring Mate syntax verification against source-of-truth before writing examples
- 2026-05-27T00:00:00Z - F7 - 625c586 - Fixed extension manifest name to valid VSCode identifier (non-scoped)
- 2026-05-27T00:00:00Z - F7 - c4f0930 - Relaxed VSCode engine constraint for wider local compatibility
- 2026-05-27T00:00:00Z - F7 - cb1c638 - Added CI workflow for VSCode publish with org-gated enable flag and VSCE token requirement
- 2026-05-27T00:00:00Z - F7 - 1da7cb0 - Added extension icon and Mate file icon theme contribution
- 2026-05-27T00:00:00Z - F7 - 67024c3 - Refined extension branding icon path and resized Mate file icon visual weight

## Notes
- Keep exactly one item as `[~]` during execution.
- Do not mark `[x]` without implementation and `Commits:` references.
- Related: [[docs/memory/README]], [[docs/obsidian-memory-workflow]]
