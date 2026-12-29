# State Semantics

## Overview

Mate components define state before the HTML section.

```mate
let count = 0
const title = 'Counter'

<h1>{title}: {count}</h1>
```

## Rules

1. `let` declares reactive state.
   - Changes to `let` values must update rendered output.
   - The explicit `props()` declaration is the public-input exception; see [[docs/language/mate-spec/02-props]].
2. `const` declares non-reactive values.
   - `const` is configuration/constant data and must not be reassigned.
3. A `let` that depends on another changing variable behaves as computed reactive state.
4. Async assignments are allowed in `let` declarations.
   - Example: `let pokemon = await fetch(...).then(...)`

## Side Effects and State Updates

- Side effects (promise callbacks, fetch chains, timers, event callbacks) may update `let` state.
- Updates triggered by these side effects must propagate to template rendering.

## Evidence

- Reactive update from event assignment/increment is reflected in snapshots:
  - `tests/src/x-counter/x-counter.mate`
  - `tests/src/x-counter/__snapshots__/x-counter.test.js.snap`
- Async `let` + dependency recompute pattern is reflected in snapshots:
  - `tests/src/pokemon-toggle/pokemon-toggle.mate`
  - `tests/src/pokemon-toggle/__snapshots__/pokemon-toggle.test.js.snap`
