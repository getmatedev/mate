# Template Semantics

## Overview

Mate templates are HTML-like with embedded mustache expressions and control blocks.

## Expressions

- Interpolation: `{expression}`
- Allowed in text and attribute contexts.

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

- Conditionals in fixtures/tests:
  - `tests/src/x-toggle/*.mate`
  - `tests/src/if-multiple/if-multiple.mate`
- Grammar source:
  - `packages/tree-sitter-mate/dev/grammar.mustache.js`
