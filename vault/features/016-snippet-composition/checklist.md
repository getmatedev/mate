# Snippet Composition v1

Issue: [#89](https://github.com/getmatedev/mate/issues/89)
Branch: `feature/snippet-composition`

## Approved scope

- Mate-to-Mate composition using component-level `{#snippet name(parameters)}`
  declarations and `{@render name(arguments)}` invocations, including optional calls.
- Explicit renderable props, implicit `children`, lexical ownership, reactive
  captures, forwarding, and existing `#if` fallback / `#for` iteration syntax.
- Preserve native `HTMLElement.children`; Shadow DOM remains independent of composition.
- VSCode highlighting, completion, navigation and diagnostics share compiler facts.
- The maintainer approved builds/native-WASM regeneration, browser/editor test
  gates, tracking commits and a PR to beta on 2026-12-30. The scoped exception is
  recorded in `~/.config/opencode/AGENTS.md`.
- External HTML/React content projection, nested/exported snippets, TypeScript,
  required cross-component type checking and the full public manifest are outside v1.

## Checklist

- [x] F0. Initialize the branch and approved checklist.
  - Created: 2026-12-30T23:35:00Z
  - Commits: `331dae0`.
  - Evidence: started from beta and fast-forwarded main history to `7f7b7fd` with
    identical file contents, preserving the normal feature-to-beta route.
- [~] F1. Define the language contract and update #89.
  - Created: 2026-12-30T23:35:00Z
  - Tests planned: review expected/current/gap rules against parser, compiler and
    browser fixtures before implementing new semantics.
- [ ] F2. Implement grammar nodes, boundaries and captures.
  - Created: 2026-12-30T23:35:00Z
  - Tests first: declaration/call ASTs, parameters, optional calls, nested expressions,
    malformed snippets and JavaScript/snippet/HTML boundaries; retain existing corpus.
- [ ] F3. Implement semantic analysis and compiler tooling metadata.
  - Created: 2026-12-30T23:35:00Z
  - Tests first: duplicate/unknown names, arity, readonly parameters, lexical shadowing,
    children ambiguity, source locations, partial editor input and Unicode ranges.
- [ ] F4. Lower snippets and implement owner-aware reactive composition.
  - Created: 2026-12-30T23:35:00Z
  - Tests first: native/WASM parity; stable renderable identity with changing captures;
    receiver arguments, ordinary/arrow event handlers, nested calls and forwarding.
- [ ] F5. Verify browser lifecycle, DOM identity and regressions.
  - Created: 2026-12-30T23:35:00Z
  - Tests: implicit/explicit children, optional/fallback transitions, repeated
    invocations, focus/local state, disconnect/reconnect and none/open/closed modes.
- [ ] F6. Implement and validate VSCode snippet assistance.
  - Created: 2026-12-30T23:35:00Z
  - Tests first: completions, definitions, imports, renderable props and diagnostics
    from shared metadata, including partial syntax and string/comment lookalikes.
- [ ] F7. Regenerate dependent assets, complete documentation and run integration gates.
  - Created: 2026-12-30T23:35:00Z
  - Gates: setup, Cargo, grammar, compiler WASM API, Vite, editor, Playwright,
    `bun run test:ci`, grammar runtime, highlighter and Node/browser capture parity.
  - Confirm CI coverage, commit-linked checklist completion and PR governance.

## Progress Log

- 2026-12-30T23:35:00Z — F0 — The maintainer approved the snippet model and limited
  composition to Mate consumers, then authorized implementation, scoped builds,
  tracking commits and a PR to beta. Main history was synchronized before feature work.

Related: [[docs/language/mate-spec/05-snippets]], [[docs/language/mate-spec/02-props]], [[features/012-props-v1/checklist]].
