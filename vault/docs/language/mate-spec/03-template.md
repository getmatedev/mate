# Template Semantics

## Overview

Mate templates are HTML-like with embedded mustache expressions and control blocks.

## JavaScript/template boundary

- Expected: an import or declaration may omit its semicolon before a newline
  followed by the root HTML element, including a root with quoted attributes.
- Current: the scanner repair and unchanged canonical starter regression pass
  locally; see [[features/014-starter-asi-compatibility/checklist]].
- Evidence: `packages/tree-sitter-mate/dev/src/scanner.c` and the bundled
  `packages/mate/templates/default/src/app.mate`.
- Action: integrate the fix and verify the next published beta before promotion.

## Expressions

- Interpolation: `{expression}`
- Allowed in text and attribute contexts.
- Nesting does not change expression or event semantics: expressions inside
  descendant elements must be lowered just like expressions in direct children.
  Nested conditional blocks must also be visited rather than emitted as source text.

Example:

```mate
<h1>Hello {name}</h1>
<img src={pokemon?.sprites?.front_default} />
```

## Conditional Blocks

- `if`: `{#if condition} ... {/if}`
- `else if`: `{else if condition}`
- `else`: `{else}`

Nested conditionals are supported.

## Loop Blocks

- Grammar includes `for-of` block syntax:
  - `{#for item of items} ... {/for}`
- Current implementation status is tracked in `known-gaps.md`.

## Event Bindings

- Event-like attributes can mutate reactive state using expressions.

Example:

```mate
<button onclick={count++}>Click</button>
<button onclick={() => selected = 'ditto'}>Ditto</button>
```

## Evidence

Imported Mate component inputs follow [[docs/language/mate-spec/02-props]], including
property-valued static inputs and callback props.

The approved snippet extension and its implementation status are tracked in
[[docs/language/mate-spec/05-snippets]].

- Conditionals in fixtures/tests:
  - `tests/src/x-toggle/*.mate`
  - `tests/src/if-multiple/if-multiple.mate`
- Grammar source:
  - `packages/tree-sitter-mate/dev/grammar.mustache.js`
- Nested lowering and regression coverage:
  - `packages/compiler/dev/src/strategies/lit_strategy/html_visitor.rs`
  - `tests/src/x-counter-nested/x-counter-nested.mate`, its Jest tests, and its Storybook interaction.
  - Issue #23; release verification status is recorded in `known-gaps.md`.
