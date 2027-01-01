# Snippet Composition v1

Issue: [#89](https://github.com/getmatedev/mate/issues/89)
Branch: `feature/snippet-composition`
PR: [#153](https://github.com/getmatedev/mate/pull/153), merged to `beta` at `2529904`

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
- [x] F1. Define the language contract and update #89.
  - Created: 2026-12-30T23:35:00Z
  - Commits: `2e094c6`.
  - Tests planned: review expected/current/gap rules against parser, compiler and
    browser fixtures before implementing new semantics.
- [x] F2. Implement grammar nodes, boundaries and captures.
  - Created: 2026-12-30T23:35:00Z
  - Commits: `a2de6d4`.
  - Verified: 173 corpus cases, 9 grammar runtime/capture tests and all 24 existing
    Cargo tests pass. JavaScript ASI already recognizes the new block boundary;
    the scanner does not require another change for the covered snippet forms.
  - Tests first: declaration/call ASTs, parameters, optional calls, nested expressions,
    malformed snippets and JavaScript/snippet/HTML boundaries; retain existing corpus.
- [x] F3. Implement semantic analysis and compiler tooling metadata.
  - Created: 2026-12-30T23:35:00Z
  - Commits: `2ff8778`.
  - Verified: 5 semantic tables and 5 source-analysis tests pass natively; the
    regenerated WASM API passes 6 tests and runtime packaging passes 4 tests.
    Analysis retains symbols from incomplete input and converts ranges to UTF-16.
  - Tests first: duplicate/unknown names, arity, readonly parameters, lexical shadowing,
    children ambiguity, source locations, partial editor input and Unicode ranges.
- [x] F4. Lower snippets and implement owner-aware reactive composition.
  - Created: 2026-12-30T23:35:00Z
  - Commits: `9691bb2`, `23a076e`.
  - Verified so far: 7 snippet behavior tests, 7 WASM API/parity tests and the full
    36-test Jest / 12-snapshot / 16-story Chromium gate pass after setup.
  - Tests first: native/WASM parity; stable renderable identity with changing captures;
    receiver arguments, ordinary/arrow event handlers, nested calls and forwarding.
- [x] F5. Verify browser lifecycle, DOM identity and regressions.
  - Created: 2026-12-30T23:35:00Z
  - Commits: `c7ab7f8`.
  - Verified: all 14 Playwright scenarios pass, including 7 snippet scenarios for
    none/open roots, closed-root callbacks, focus/selection, lifetime and HMR.
    The 7 snippet Jest tests, 7 WASM/parity tests and 19 Vite tests also pass.
  - Tests: implicit/explicit children, optional/fallback transitions, repeated
    invocations, focus/local state, disconnect/reconnect and none/open/closed modes.
- [x] F6. Implement and validate VSCode snippet assistance.
  - Created: 2026-12-30T23:35:00Z
  - Commits: `efcabfb`.
  - Tests first: completions, definitions, imports, renderable props and diagnostics
    from shared metadata, including partial syntax and string/comment lookalikes.
  - Verification: TextMate tokenization, lexical completion boundaries, real Extension
    Host behavior and self-contained VSIX packaging; CI also checks VSCode 1.82.0.
  - Local evidence: 9 editor tests, 5 native analysis tests and the VSCode 1.132.0
    Extension Host pass, including unsaved imported-contract updates. VSIX assembly
    succeeds with the WASM, loader and license included and development dependencies excluded.
- [x] F7. Regenerate dependent assets, complete documentation and run integration gates.
  - Created: 2026-12-30T23:35:00Z
  - Commits: `762cdb2`.
  - Gates: setup, Cargo, grammar, compiler WASM API, Vite, editor, Playwright,
    `bun run test:ci`, grammar runtime, highlighter and Node/browser capture parity.
  - Confirm CI coverage, commit-linked checklist completion and PR governance.
  - Review regression: prove optional render calls skip argument side effects for
    both null and undefined before completing the integration gate.
  - Verified locally after full setup: 173 corpus cases; 9 grammar runtime tests;
    35 Cargo tests; 7 compiler API/parity tests; 37 Jest tests, 12 snapshots and 16
    Storybook interactions; 14 Playwright scenarios; 19 Vite and 2 transformer tests;
    9 editor tests and VSIX assembly; 2 highlighter tests and 54 matching Node/browser
    captures; 2 playground tests; 38 release and 8 CI-policy tests.
  - CI coverage: `.github/workflows/tests.yml` executes Cargo, compiler API, grammar
    corpus/runtime, transformer, Jest/Storybook, Vite, Playwright, editor unit/host,
    VSIX packaging and highlighter capture verification. Editor hosts include pinned
    VSCode 1.132.0 and minimum 1.82.0; hosted results are recorded on the PR.
- [x] F8. Align the editor minimum with CI's compiler runtime and verify hosted checks.
  - Created: 2026-12-31T18:32:07Z
  - Commits: `3183589`.
  - Failure evidence: run `53016648444`, job `164159449027`, passed the current
    Extension Host but failed VSCode 1.74 with Node.js 16.14.2 against a loader
    requiring Node.js 18.3. Local Emscripten defaults had allowed Node.js 16.
  - Fix: declare VSCode 1.82+, set `MIN_NODE_VERSION=180300` explicitly, and isolate
    each host's profile/cache. Verify the actual minimum host in CI rather than
    weakening the generated runtime check or pinning an obsolete compiler toolchain.
  - Local verification: full setup, 9 editor tests, the real 1.132.0 host with a fresh
    profile, 7 compiler API/parity tests and VSIX packaging pass with the explicit target.
  - Hosted verification: [run 53017993374](https://github.com/getmatedev/mate/actions/runs/53017993374),
    attempt 2, passed every check at `3183589`. The source job passed all steps,
    including VSCode 1.82.0/1.132.0 and VSIX packaging, on attempt 1. Only macOS
    required a retry after GitHub reported hosted-runner capacity constraints;
    its second attempt passed in 30 seconds. Linux and Windows also passed.

## Progress Log

- 2026-12-30T23:35:00Z — F0 — `331dae0` — The maintainer approved the snippet model and limited
  composition to Mate consumers, then authorized implementation, scoped builds,
  tracking commits and a PR to beta. Main history was synchronized before feature work.
- 2026-12-30 — F1 — `2e094c6` — Recorded the approved contract and replaced #89's
  former native-slot scope with Mate-only snippet composition and editor assistance.
- 2026-12-30 — F2 — `a2de6d4` — New corpus cases failed against the baseline
  parser, then passed after adding structural declaration/render nodes. Grammar
  artifacts were generated by the workspace build; the existing corpus remains green.
- 2026-12-31 — F3 — `2ff8778` — Added readonly/name/arity/children diagnostics
  and compiler-owned source facts for editor consumers. The additive analyze API
  is exported through the same native core and WASM allocation/free boundary;
  metadata inspection does not execute component JavaScript.
- 2026-12-31 — F4 — `23a076e` — The initial behavior fixtures failed before
  lowering. Owner-aware snippets now pass stable-reference capture updates,
  forwarding, event context, implicit content, replacement and reconnect tests.
- 2026-12-31 — F4 — `9691bb2` — Cached Jest transforms reused pre-lowering
  receiver code even after regenerating WASM; a no-cache run exposed the mismatch.
  Cache keys now include the actual compiler WASM, loader and transformer sources.
  Two focused regression tests and the normal full test:ci command pass; the new
  cache tests are wired into CI.
- 2026-12-31 — F5 — `c7ab7f8` — Real-browser coverage found stale HMR bodies
  behind stable snippet handles. Handles now dispatch through patchable owner
  methods and Vite invalidates consumers explicitly. The failing HMR case passes;
  strict-mode parameter names are rejected before generating invalid JavaScript.
- 2026-12-31 — F6 — `efcabfb` — Bundled compiler analysis into VSCode and added
  completion, navigation, hover and live diagnostics. A regex lookalike regression
  now suppresses template completions using compiler-owned exclusion ranges. Real
  TextMate and Extension Host tests cover highlighting and imported-buffer refresh;
  packaging was inspected and both editor layers are wired into CI.
- 2026-12-31 — F7 — `762cdb2` — Review found that eager argument arrays evaluated
  optional-call arguments even when the snippet was absent. A failing behavior
  regression now passes for null, undefined and spread arguments after deferring
  argument evaluation until after the absence check; native/WASM output still agrees.
  Full setup and all local integration/pre-PR gates pass. Source docs distinguish
  verified feature behavior from the still-unreleased public package capability.
- 2026-12-31 — F8 — `3183589` — PR #153's initial source job exposed a runtime
  compatibility mismatch: newer Emscripten requires Node.js 18.3, while the declared
  VSCode 1.74 floor embeds Node.js 16. The extension minimum and generated runtime
  target now agree on VSCode 1.82+/Node.js 18.3+; CI tests the real minimum host.
  Run `53017993374` verifies the fix and the full source suite; a capacity-only macOS
  retry completed the three-platform public-install checks. All checklist items
  are implemented, commit-linked and verified; PR #153 remains open for review.
- 2026-12-31 — Beta delivery — `2529904` — The maintainer authorized merging #153.
  Automatic publication delivered `0.11.0-beta.1`; the isolated snippet consumer,
  signed provenance and exact-version three-platform matrix passed. Durable delivery
  evidence is in [[docs/release/snippets-beta-validation]], with normal-promotion
  preparation in [[features/017-snippet-stable-promotion/checklist]].

Related: [[docs/language/mate-spec/05-snippets]], [[docs/language/mate-spec/02-props]], [[docs/release/snippets-beta-validation]], [[features/017-snippet-stable-promotion/checklist]], [[features/018-snippet-release-adoption/checklist]], [[features/012-props-v1/checklist]].
