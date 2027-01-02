# Public Props v1

## Rule: explicit component inputs

- Expected: one top-level client declaration of the form
  `let { label, count = 0 } = props()` declares public reactive inputs.
  Plain `let` remains internal reactive state; `const` remains non-reactive.
- Current: implemented and published in `0.10.0`; native and WASM compilation
  share the same analysis and diagnostics. Implementation evidence is tracked in
  [[features/012-props-v1/checklist]]; public delivery and consumer verification
  are recorded in [[docs/release/props-beta-validation]].
- Evidence: `packages/tree-sitter-mate/dev/grammar.javascript.js`
  (`object_pattern`, `object_assignment_pattern`, `call_expression`);
  `packages/compiler/dev/src/strategies/lit_strategy/model.rs`,
  `packages/compiler/dev/src/strategies/lit_strategy/js_visitor.rs`,
  `packages/compiler/dev/tests/props.rs`, and `tests/src/x-props/`.
- Gap: the v1 behavior below is verified; deferred syntax is listed explicitly.
- Next: track post-publication verification and consumer adoption through the
  release record and [[features/015-props-release-adoption/checklist]].

## Declaration and ownership

`props()` is compiler syntax with no import and no arguments. V1 accepts shorthand
object bindings and defaults. The declaration must be the only declarator in its
top-level `let` statement. Empty patterns, duplicate declarations/bindings, reserved
runtime names, nested declarations, renaming, rest, array/nested patterns, and
other calls or references to the intrinsic are compile errors with source locations.

Props are read-only bindings inside the child. Direct assignment, increments,
compound/destructuring assignment, and member writes rooted in a prop are errors.
Lexically shadowing callback/loop/local bindings are independent and remain writable.
This is a compile-time ownership contract, not a deep runtime freeze: mutating a
passed object through an alias or method is not statically prevented and should be
avoided. Callback props provide upward communication.

## Defaults and values

- Missing props without defaults read as `undefined`; v1 does not enforce required
  inputs across files at runtime.
- Default expressions are evaluated once per component instance, in declaration
  order during construction, and cached for that instance.
- Omitting a prop or passing `undefined` uses that cached default. Assigning
  `undefined` after a concrete value restores it. `null`, `false`, `0`, and `''`
  are preserved.
- Defaults may reference earlier ordinary component bindings and imports. They
  must not depend on another prop or a later component binding; those forms are
  diagnosed rather than introducing initialization-order-dependent behavior.
- Objects, arrays, and functions pass by identity without string conversion.

## Parent bindings and attributes

Named/default `.mate` imports identify component tags, including import aliases.
The compiler emits side-effect imports and the corresponding custom-element tag.
All ordinary inputs on imported Mate tags use property bindings, including static
strings and bare booleans. For example, `label="Clicks"`, `count={count}`, and
`disabled` pass a string, a value, and `true` respectively. Exact camelCase property
names are preserved. `class`, `style`, `id`, `slot`, `part`, `role`, `title`, `aria-*`,
and `data-*` remain host HTML attributes. Event-like attributes on native elements
retain event behavior; `onChange={callback}` on a Mate component is a callback prop.
Native/lowercase custom elements retain their existing attribute/event behavior.

Host attribute names are reserved in prop declarations to avoid an ambiguous
input that cannot be passed consistently from a parent.

Public props use `attribute: false`; reading/writing HTML attributes does not set
them and property changes do not reflect to attributes. Keeping static inputs as
attributes would contradict this policy, so static inputs also use property bindings.

## Explicitly deferred

TypeScript annotations/type declarations are not supported by the current Mate
grammar (contrary to the original issue's research assumption). Type checking and
syntax expansion belong to #84. Renaming, rest/spread, bindable props, attribute
reflection/coercion, kebab-case aliases and cross-component type/contract validation
remain outside v1. The public component manifest exposes conservative source facts;
it does not introduce required props, enforced types or cross-file validation. See
[[docs/language/component-manifest]].

## Implementation record

What: Props use separate compiler metadata and per-instance accessors; expression
rewriting and read-only diagnostics respect lexical bindings. Known imported
component tags are lowered directly from syntax nodes, including attributes,
aliases, nested children, and self-closing roots.

Why: Constructor defaults alone fail when the parent later passes `undefined`;
attribute bindings would stringify object/function inputs or bypass
`attribute: false`. Compiler-owned lowering keeps CLI, WASM, Jest, and Vite on the
same contract. Shared expression analysis also prevents shadowed async callback
parameters from becoming instance references or self-triggering dependencies.

Where: `packages/compiler/dev/src/strategies/lit_strategy/`, the checked native
entrypoint, WASM diagnostic bridge, and the regression/browser fixtures above.

Learned: The original research assumed TypeScript syntax and attribute-preserving
plugin rewrites that the current code did not provide. Browser tests verify static
string entity decoding, camelCase callbacks, bare booleans, reference identity,
default resets, local state, loops, and conditional interpolation.

Related: [[docs/language/mate-spec/01-state]], [[docs/language/mate-spec/03-template]],
[[docs/language/mate-spec/known-gaps]], [[features/012-props-v1/checklist]],
[[docs/language/mate-spec/04-shadow-dom]], [[docs/language/mate-spec/05-snippets]].
