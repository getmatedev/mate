# Native Component Manifest MVP

Research: [#87](https://github.com/getmatedev/mate/issues/87), strategy [#86](https://github.com/getmatedev/mate/issues/86).
Implementation: [#158](https://github.com/getmatedev/mate/issues/158).

Availability: implemented in [[features/019-component-manifest/checklist]] and
published in normal `0.12.0`, following `0.12.0-beta.1`. Native/WASM/facade parity,
browser use and signed public package evidence are recorded in
[[docs/release/component-manifest-validation]].

The first interactive consumer shipped in 0.13.0: [[docs/tooling/playground-manifest]].
Its public guide and deployed-site verification are recorded in
[[docs/release/playground-manifest-validation]] and [[features/021-playground-manifest/checklist]].

## Decision and current baseline

What: Add an opt-in, compiler-owned single-file manifest using the existing parser,
component model, scope/reference collector and shadow resolver. It describes a
component contract separately from its generated JavaScript and the editor-oriented
`analyze()` response.

Why: Consumers need trustworthy public inputs and explicit uncertainty, without
reimplementing Mate parsing or treating every reactive state field as public API.

Where: `packages/compiler/dev/src/strategies/lit_strategy`, the compiler WASM
wrapper and the native CLI delegated to by `@getmate/mate`.

The original #87 draft predates props and snippets. Normal 0.11.0 already provides
explicit `props()`, readonly inputs, snippet composition, compiler-owned component
import/tag mappings and UTF-16 source facts. Public props and children are no longer
missing language concepts. Emitted-event contracts, required inputs, explicit types
and cross-file type analysis remain unavailable.

## Schema 1 contract

`schemaVersion` is the integer `1`, independent of package and editor-analysis versions.
Arrays retain source order (or deterministic first-occurrence order); serialization
must never depend on hash-map iteration. Ranges use zero-based UTF-16 positions,
with exclusive ends, matching the existing editor metadata contract.

| Section | Fields and meaning |
| --- | --- |
| `source` | Caller-provided `name` and optional `file` (`null` when omitted). No filesystem resolution occurs in the compiler library. |
| `component` | `tagName` from the same normalization as compilation; resolved `shadow` and `shadowOrigin` (`directive` or `default`). Generated class names are not a public contract. |
| `publicApi.props` | Source-declared `name`, `range`, `readOnly: true`, `required: null`, optional `default`, and `renderable` usage evidence. Generated storage names are never exposed. |
| `publicApi.attributes` | Empty in v1: declared props are property-only and are not reflected attributes. Platform-inherited host attributes are not enumerated. |
| `publicApi.emittedEvents` | `null`: event emission contracts are not declared by current Mate syntax. This is different from a proven empty event list. |
| `state` | Simple component-level declarations with `name`, `range`, `kind`, `reactive` and optional `initializer`. These remain private implementation facts. |
| `snippets` | Component-local names, parameters and ranges, with `visibility: local`. Local definitions are not automatically public renderable inputs. |
| `template` | Authored `rootTag`, DOM `eventHandlers`, template `branches`/`loops`, `renders`, imported `components` and resolved template `references`, including snippet bodies. |
| `dependencies` | Static `components` and `modules` imports, each with source specifier, local binding names and range. Side-effect imports have no bindings; imports are not followed or executed. |
| `diagnostics` | Stable `code`, `severity`, `message` and optional UTF-16 `range`, explaining unsupported or incomplete facts. |

Declared names, locations and syntactic forms are source facts. An initializer/default
is represented as `{ expression, range, typeHint: { kind, confidence } }`.
`expression` is source text, never an evaluated value. `kind` can be `number`,
`string`, `boolean`, `null`, `undefined`, `array`, `object`, `function`, `snippet`
or `unknown`; known initializer hints have `confidence: inferred`, unknown ones
have `confidence: unknown`. These hints describe the initializer only, not enforced
input or assignment types. Calls and other dynamic expressions remain unknown.

`renderable` is `{ value: true, confidence: inferred }` when a prop is resolved as
an `@render` target or has a local snippet default; otherwise it is
`{ value: null, confidence: unknown }`. Absence of a local call does not prove that
a forwarded input is not renderable. Observed calls do not establish a declared
public arity/type contract. Requiredness also remains unknown even without a default.

Handled DOM events belong in `template.eventHandlers`, not `publicApi.emittedEvents`.
An imported component's `onChange={...}` is a property binding, not a DOM event.
Template facts include local snippet bodies but exclude JavaScript-string/comment
lookalikes. Generic JavaScript implementation details are not exported as public API.

## API and error behavior

Structured validation errors and the dedicated read-only checker are defined in
[[docs/tooling/static-check]], sharing these validators without changing schema 1.
The separate [[docs/tooling/component-graph]] projection adds snapshot-scoped links
between known source declarations and uses while retaining this manifest contract.

- Rust: `manifest_mate(source, name, file: Option<&str>) -> Result<ComponentManifest, Diagnostic>`.
- WASM/JS: `Matec().manifest(source, name, file?) -> ComponentManifest`.
- Native: `matec input.mate --manifest [--output manifest.json]`.
- Facade: `mate manifest input.mate [--output manifest.json]`, delegated to the native compiler.

The CLI writes only JSON to stdout unless an output path is supplied. Manifest mode
never implicitly creates a JavaScript file. Compilation and analysis entry points
keep their current behavior. Invalid syntax or semantics rejects manifest generation;
it does not emit a plausible public contract from partial editor facts. The JS API
throws a `SyntaxError`, and the CLI exits non-zero before writing output. Embedded
NUL input/metadata is rejected to preserve native/WASM string-boundary parity.

The JS wrapper accepts an omitted/null `file` and preserves an explicitly empty
string. Non-string source/name or non-null non-string file values throw `TypeError`.
CLI `source.name` is the same normalized file stem used by compilation;
`source.file` retains the exact input argument. Both CLI forms reach the same native
collector, and facade tests use a fresh isolated native artifact rather than a
potentially stale workspace `vendor` copy.

Source analysis remains tolerant of incomplete editor input. Manifest generation
is strict, but can return informational uncertainty diagnostics for valid sources.
Neither interface executes component JavaScript, imports, default functions or getters.

## Prototype boundaries and verification

Included: identity/shadow, public props/default hints, private simple declarations,
local snippets/renderable usage, static imports and conservative template facts.
Excluded: generated docs/stories/tests, event/type syntax, full type checking,
cross-file dependency resolution, project-config loading, accessibility policy and
design-system enforcement. A full AST or arbitrary JavaScript interpreter is not part
of this API.

Fixtures must cover props versus private state, children storage hygiene, source
locations/Unicode, defaults that must not execute, shadow overrides, aliases and
side-effect imports, optional/forwarded snippets, handled versus emitted events,
string/comment lookalikes, invalid source and output preservation. Native and WASM
must return equivalent JSON for identical inputs, including optional source metadata.

Related: [[features/019-component-manifest/checklist]], [[features/020-manifest-stable-promotion/checklist]], [[docs/release/component-manifest-validation]], [[docs/language/mate-spec/02-props]], [[docs/language/mate-spec/05-snippets]], [[docs/language/mate-spec/known-gaps]].
