# Mate Language Specification

This folder is the source of truth for Mate language behavior.

## Purpose

- Define how Mate components must be written and interpreted.
- Separate language semantics from parser/compiler implementation details.
- Provide a stable contract for Lit-to-Mate migration and auditing.

## Normative Sections

- `01-state.md` - reactive and non-reactive state rules.
- `02-props.md` - public inputs, defaults, ownership, and parent-to-child bindings.
- `auditor-severity-contract.md` - strict `fail/toolchain`, `fail/component`, and `warning` criteria.
- `03-template.md` - template syntax and rendering semantics.
- `04-shadow-dom.md` - shadow directives, precedence, and diagnostic coordinates.
- `05-snippets.md` - approved Mate-to-Mate snippet composition contract and implementation status.
- `known-gaps.md` - expected vs current behavior mismatches.

## Principles

- Semantics first: language rules are decided here before implementation changes.
- Evidence-driven: each rule should reference tests, snapshots, grammar, or compiler behavior.
- Backward-safe evolution: rule changes must update this spec and the related audit skills.

## Baseline

- Version: `v0.1-draft`
- Coverage: state, public props, template semantics, snippet composition, Shadow DOM,
  auditor severity contract, and known gaps.
