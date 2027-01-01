# Snippet Composition v1

## Rule: compiler-managed Mate composition

- Expected: reusable, parameterized template fragments compose imported Mate
  components through property values, independently of Shadow DOM mode.
- Current: implemented in [[features/016-snippet-composition/checklist]], published
  in normal release `0.11.0` on 2026-12-31 and adopted by the website on 2027-01-01.
  Public native/WASM, snippet/HMR consumer, signed provenance, exact-version platform
  and deployed-site evidence is in [[docs/release/snippets-beta-validation]].
- Evidence:
  - `packages/tree-sitter-mate/dev/grammar.mustache.js` and `dev/test/corpus/snippets.txt`.
  - `packages/compiler/dev/src/strategies/lit_strategy/{snippets,analysis,html_visitor}.rs`
    and `snippet_runtime.js`; native and WASM API regressions.
  - `tests/src/x-snippets/`, `tests/e2e/snippets.spec.js`, highlighter capture parity
    and `packages/vscode-mate/test/` with real TextMate/Extension Host coverage.
  - Public normal packages from `4c4b36a`, exact-version matrix `53057489606` and
    website #24/v1.3.0, linked in [[docs/release/snippets-beta-validation]].
- Gap: normal releases before 0.11.0 do not include snippets. External content projection,
  nested/exported declarations and full cross-component types remain outside v1.
- Next: retain these regression gates for subsequent releases. Promotion and
  adoption are recorded in [[features/017-snippet-stable-promotion/checklist]] and
  [[features/018-snippet-release-adoption/checklist]].

## Declarations and values

```mate
let prefix = 'Hello'

{#snippet greeting(name)}
  <p>{prefix}, {name}</p>
{/snippet}

<section>
  {@render greeting('Ana')}
  {@render greeting('Luis')}
</section>
```

- Declarations appear at component scope after client JavaScript and before the
  single rendered root. They do not render DOM or create another custom element.
- A body may contain text, elements, expressions, conditionals, loops and snippet
  invocations. Nested declarations and exports are outside v1.
- Parameters are unique simple identifiers. Defaults, destructuring and rest
  parameters are outside v1. Parameters shadow component bindings lexically.
  They must be valid strict-mode JavaScript bindings, including exclusion of
  `eval`, `arguments` and reserved words.
- Names must not conflict with imports, props, state or other snippet declarations.
  The intrinsic `props` and generated `__mate*` namespace remain reserved.
- Named snippet values are stable per declaring component instance and may be
  passed, selected, stored and forwarded as opaque renderable values.
- Declarations are visible throughout their component scope. Their bodies are
  evaluated only when rendered, so a snippet value can supply a prop default.
- Snippets are invoked with `@render`, not as ordinary JavaScript callbacks.

## Invocation, absence and fallback

`{@render row(item)}` invokes a snippet using JavaScript argument expressions.
Known local calls receive static name/arity diagnostics. Dynamic renderable inputs
are checked when invoked. Simple parameters require the matching argument count.
The v1 render target is a binding name; select or retrieve more complex renderable
values in JavaScript bindings before rendering them.

`{@render heading?.()}` produces no content when the value is `null` or `undefined`.
As with a JavaScript optional call, absence also skips argument evaluation, including
spread expressions and side effects.
Other non-snippet values are errors, not implicit string/HTML renderers.

Fallback uses existing `#if`/`{else}` blocks. It is based on the presence of a
snippet value, not whether a provided snippet happens to render an empty result.
Ordinary expression interpolation retains its existing role; `@render` identifies
renderable invocation explicitly.

## Props and implicit children

```mate
import { Card } from './card.mate'

{#snippet heading()}
  <h2>Profile</h2>
{/snippet}

<Card heading={heading}>
  <p>Profile details.</p>
</Card>
```

```mate
let { heading, children } = props()

<article>
  <header>{@render heading?.()}</header>
  {#if children}
    {@render children()}
  {else}
    <p>No content.</p>
  {/if}
</article>
```

- Explicit renderable inputs use the existing property-binding contract. They
  retain reference identity and do not become HTML attribute strings.
- Content between an imported Mate component's tags becomes one implicit
  zero-parameter `children` snippet. It is not also emitted as DOM children.
- Whitespace and comments alone do not create implicit content. An authored
  conditional or expression does create content even if its current result is empty.
- Supplying both an explicit `children` input and implicit content is a compile error.
- The source binding `children` uses generated private storage; native
  `HTMLElement.children` remains the live DOM collection. The compiler must not
  generate a `children` accessor or property assignment that masks it.
- Ordinary component inputs still obey host-attribute reservations. Use a renderable
  prop such as `heading`, not the reserved HTML host attribute `title`.
- Raw custom-element tags retain their ordinary DOM behavior. This content protocol
  is for imported Mate components; external HTML/React projection is outside v1.

## Ownership, updates and lifetime

- Captured state and event expressions belong to the component declaring the
  snippet. Rendering in another component does not change that lexical owner.
- Invocation arguments belong to the receiving call site. Parameters are readonly
  inputs: direct and member writes rooted in them are diagnosed, like props. This
  is not deep runtime freezing; the existing alias/method limitations still apply.
- Bare event-handler references in a snippet retain the declaring component as
  their Lit host context; arrow and bound function semantics remain intact.
- Producer state changes must invalidate consumers even when the snippet reference
  and every ordinary receiver prop remain unchanged. Helper-mediated captures are
  included; an unchanged function/object reference is not sufficient invalidation.
- Forwarding through a wrapper preserves the original owner and update relationship.
  Replacing, removing or disconnecting consumers must release stale subscriptions.
- Rendering a snippet twice creates independent DOM instances. Ordinary value
  updates at an unchanged invocation preserve DOM nodes, focus and component state.
  The existing positional `#for` behavior does not promise keyed reorder identity.
- Rendered nodes belong to the receiver's render tree for DOM/style encapsulation;
  expression and event scope remain with their author. Validate none/open/closed
  behavior through public interactions.

## Compiler and tooling boundary

What: Extend semantic analysis with snippet symbols, parameters, references and
render sites before generating Lit output. Use an owner-aware, versioned internal
content protocol and retain standalone Lit output for compiled components.

Why: Source scopes, readonly diagnostics, native DOM names and reactive captures
must stay consistent across CLI, WASM and editor consumers. The runtime must
distinguish producer changes from dependency-driven consumer updates and clean up
its consumer relationships.

Where: grammar/scanner/queries, the Lit strategy, compiler runtime API and
`packages/vscode-mate`.

The feature implementation uses lazy per-instance named snippet values and
versioned producer/consumer contexts. Consumers collect their source owners while
rendering and release old dependencies after replacement or disconnection.
Producer reactive-property updates invalidate consumers independently of snippet
identity; dependency-only updates do not republish through the graph. Generated
Lit identifiers use the reserved namespace inside snippet-enabled components, and
event listeners retain their producer host context. Verified source behavior and
the executed gates are recorded in the feature checklist.

Named handles dispatch through generated owner methods so HMR can refresh their
implementation while references remain stable. Vite's refresh path explicitly
invalidates snippet consumers; an owner-only forced update would otherwise leave
forwarded content unchanged. The browser regression covers a snippet retained in
state across a body edit without document reload.

Tooling metadata describes statically known symbols, imports, props, references,
render sites and diagnostics. Editor ranges use UTF-16 positions and analysis must
retain useful facts from incomplete input. This is not whole-program type checking
or the full public manifest proposed in #87.

The VSCode extension bundles that WASM analyzer with its VSIX rather than requiring
a native compiler installation. Its adapter reads local imported component
contracts, including unsaved editor buffers, and invalidates diagnostics when those
contracts change. Completion and navigation consume compiler-owned scopes and
UTF-16 ranges; string, comment, regex and JavaScript ranges suppress template-only
suggestions. TextMate tokenization and a real Extension Host are tested separately
from the language-service decisions.

The extension requires VSCode 1.82+ (Node.js 18.15), aligned with the compiler's
explicit Emscripten Node.js 18.3 runtime target. Testing only a local compiler build
is insufficient to establish the editor minimum: CI's newer toolchain rejected
the former VSCode 1.74/Node.js 16 baseline. See the compatibility follow-up in the
feature checklist and the [VSCode 1.82 runtime update](https://code.visualstudio.com/updates/v1_82#_electron-25-update).

## Required verification

- Corpus and native/WASM parity, including JavaScript/snippet/root boundaries.
- Names, parameters, arity, optional invocation and readonly/shadowing diagnostics.
- Parent-only captured changes with stable snippet identity and receiver-only arguments.
- Arrow/ordinary handlers, forwarding, cleanup/reconnection and independent instances.
- Native `children`, fallback transitions, focus, nested component state and shadow modes.
- Editor completion/definition/hover/diagnostics, imports, Unicode and partial syntax.

Related: [[docs/language/mate-spec/02-props]], [[docs/language/mate-spec/03-template]], [[docs/language/mate-spec/04-shadow-dom]], [[docs/language/mate-spec/known-gaps]], [[docs/release/snippets-beta-validation]], [[features/016-snippet-composition/checklist]], [[features/017-snippet-stable-promotion/checklist]], [[features/018-snippet-release-adoption/checklist]].
