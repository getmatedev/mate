---
name: mate-language-foundation
description: Understand and enforce Mate language semantics before grammar/compiler changes or component migrations
metadata:
  author: Walter Zalazar
---

## What I do
- Establish the semantic contract for writing Mate components before proposing parser/compiler updates
- Validate language decisions against repo evidence (tests, snapshots, grammar, compiler behavior)
- Prevent implementation-first changes that bypass language design decisions

## Core language contract
- `let` is reactive state and must affect rendered output when updated
- `const` is non-reactive configuration and should not be reassigned
- Async `let` declarations are allowed and can become computed state when dependencies change
- Side effects in callbacks/promises/timers may update reactive `let` state
- Templates support expression interpolation and conditional blocks (`if`, `else if`, `else`)

## Source of truth
- `vault/docs/language/mate-spec/README.md`
- `vault/docs/language/mate-spec/01-state.md`
- `vault/docs/language/mate-spec/03-template.md`
- `vault/docs/language/mate-spec/known-gaps.md`

## Decision rules
- Define or update spec behavior first, then update implementation.
- For each claim about language behavior, provide at least one evidence reference.
- If behavior is uncertain, document it in `known-gaps.md` before coding assumptions.

## Evidence map
- Reactivity/event mutation examples:
  - `tests/src/x-counter/x-counter.mate`
  - `tests/src/x-counter/__snapshots__/x-counter.test.js.snap`
- Async recompute pattern:
  - `tests/src/pokemon-toggle/pokemon-toggle.mate`
  - `tests/src/pokemon-toggle/__snapshots__/pokemon-toggle.test.js.snap`
- Grammar constructs:
  - `packages/tree-sitter-mate/dev/grammar.mustache.js`

## When to use me
Use this before:
- designing new Mate syntax,
- changing tree-sitter grammar semantics,
- altering compiler behavior that affects rendered output,
- migrating Lit components to Mate.

## Quick validation commands
- `bun run --filter tests test:unit -- x-counter`
- `bun run --filter tests test:unit -- if-multiple`
- `bun run --filter @getmate/mate test`
