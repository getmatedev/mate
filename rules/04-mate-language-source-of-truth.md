# Mate Language Source of Truth

## Rule

When describing, exemplifying, or validating Mate language syntax/semantics, always
use the repository language definition as the source of truth before writing or
modifying examples.

## Required Evidence Order

1. Grammar/spec references (`packages/tree-sitter-mate`, language docs under `docs/language/mate-spec`).
2. Compiler/runtime fixtures and tests (`packages/compiler/test/fixtures`, `tests/src`, `.mate` fixtures).
3. Existing templates/examples (`packages/mate/templates/default/src`).

If examples disagree, prioritize grammar + tests and fix the inconsistent example.

## Enforcement

- Do not introduce new `.mate` snippets based on assumption.
- Before claiming syntax is valid, verify against at least one parser/fixture reference.
- When a wrong Mate snippet is found, correct it and record traceability in the active checklist.
