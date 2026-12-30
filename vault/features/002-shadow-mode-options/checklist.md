# Feature: shadow-mode-options

Props-validation compatibility follow-up: [[features/013-shadow-directive-compatibility/checklist]],
with the current contract in [[docs/language/mate-spec/04-shadow-dom]].

## Objective
Support Shadow DOM configuration at project and component level with three modes:
- `none` (default)
- `open`
- `closed`

Precedence:
1. Component config
2. Project config
3. Internal default (`none`)

## Checklist

- [x] F0. Initialize feature branch and checklist baseline.
  - Scope: create branch `feature/shadow-mode-options`, commit this checklist as baseline.
  - Commits: 0534a24

- [x] F1. Define compiler/runtime config contract for `shadow` modes and precedence.
  - Scope: document accepted values, defaults, and precedence resolution.
  - Acceptance:
    - Contract explicitly states `component > project > default(none)`.
    - Invalid values produce clear error.
  - Tests:
    - Unit: config normalization and precedence resolver.
    - Border: missing config, unknown mode, mixed casing.
  - Commits: 12998e6

- [x] F2. Add project-level `shadow` option parsing.
  - Scope: parse and expose project default shadow mode to compilation pipeline.
  - Acceptance:
    - Project config value is available in compile context.
    - No config falls back to `none`.
  - Tests:
    - Unit: parse project config and fallback behavior.
    - Border: malformed config.
  - Commits: 12998e6

- [x] F3. Add component-level `shadow` option parsing.
  - Scope: parse per-component shadow mode declaration.
  - Acceptance:
    - Component-level mode is parsed and passed into generator.
    - Component mode overrides project mode.
  - Tests:
    - Unit: component option parser.
    - Border: unsupported value.
  - Commits: 4a1d402

- [x] F4. Implement Lit codegen for `shadow: none`.
  - Scope: generator emits `createRenderRoot() { return this; }`.
  - Acceptance:
    - Generated output renders in light DOM.
    - No shadow root is created.
  - Tests:
    - Unit: codegen snapshot/expectation for `none`.
    - E2E: rendered content accessible from host element.
  - Commits: 4a1d402

- [x] F5. Implement Lit codegen for `shadow: open`.
  - Scope: generator emits `static shadowRootOptions = { mode: 'open' };`.
  - Acceptance:
    - Generated output creates open shadow root.
  - Tests:
    - Unit: codegen snapshot/expectation for `open`.
    - E2E: content visible via `element.shadowRoot`.
  - Commits: 4a1d402

- [x] F6. Implement Lit codegen for `shadow: closed`.
  - Scope: generator emits `static shadowRootOptions = { mode: 'closed' };`.
  - Acceptance:
    - Component renders correctly with closed root.
    - External code cannot inspect internals via `element.shadowRoot`.
  - Tests:
    - Unit: codegen snapshot/expectation for `closed`.
    - E2E: behavior assertions only (events/text outcomes), no internal DOM inspection.
  - Commits: 4a1d402

- [x] F7. Update Vite runtime/HMR compatibility for all modes.
  - Scope: ensure registration/patch flow does not depend solely on `host.shadowRoot`.
  - Acceptance:
    - HMR update path works in `none`, `open`, `closed`.
  - Tests:
    - Unit: runtime tests with mocked hosts for each mode.
    - Border: hosts without shadow root.
  - Commits: ec48998

- [x] F8. Refactor shared test helpers for DOM access by mode.
  - Scope: centralize querying strategy:
    - `none` -> host
    - `open` -> `host.shadowRoot`
    - `closed` -> observable behavior only
  - Acceptance:
    - Existing stories/e2e migrated to helper where applicable.
  - Tests:
    - Unit: helper behavior per mode.
  - Commits: 4a1d402

- [x] F9. Add integration coverage for precedence resolution.
  - Scope: integration tests for:
    - project `open` + component `none` => `none`
    - project `none` + component `closed` => `closed`
    - no project + no component => `none`
  - Acceptance:
    - All precedence scenarios validated end-to-end.
  - Commits: 42ac793

- [x] F10. Update docs for shadow modes, defaults, and tradeoffs.
  - Scope: explain behavior, precedence, and usage guidance.
  - Acceptance:
    - Docs clearly state default is `none`.
    - Docs explain style encapsulation tradeoffs.
  - Commits: 35015d3

- [x] F11. Verify CI coverage includes new tests.
  - Scope: confirm new unit/e2e tests run in CI commands/workflows.
  - Acceptance:
    - If missing, add explicit task to wire CI before closing feature.
  - Commits: 35015d3
  - CI commands (tests.yml):
    - `bun run test:ci`
    - `bun run --filter @getmate/vite-plugin test`
    - `bun run --filter tests test:playwright`

- [x] F12. Final feature validation and PR preparation.
  - Scope: confirm all checklist items completed with commit references and open PR following repo governance.
  - Acceptance:
    - PR title uses Angular convention.
    - PR body includes issue linkage and checklist path.
  - Commits: d7e7b9c
  - PR: https://github.com/getmatedev/mate/pull/31

## Progress Log
- 2026-05-23 - F0 - 0534a24 - checklist baseline committed
- 2026-05-23 - F1 - 12998e6 - defined shadow mode contract and normalization tests
- 2026-05-23 - F2 - 12998e6 - added project-level shadow mode parsing via Vite plugin options
- 2026-05-23 - F3 - 4a1d402 - added component-level shadow mode override parsing
- 2026-05-23 - F4 - 4a1d402 - implemented no-shadow render root code generation
- 2026-05-23 - F5 - 4a1d402 - implemented open shadow root options code generation
- 2026-05-23 - F6 - 4a1d402 - implemented closed shadow root options code generation
- 2026-05-23 - F8 - 4a1d402 - updated e2e/stories to support shadowRoot or host fallback
- 2026-05-23 - F7 - ec48998 - added runtime coverage for light DOM refresh behavior
- 2026-05-23 - F9 - 42ac793 - added precedence tests for project and component shadow directives
- 2026-05-23 - F10 - 35015d3 - documented shadow mode defaults, precedence, and tradeoffs
- 2026-05-23 - F11 - 35015d3 - verified tests run in CI workflows (tests.yml)
- 2026-05-23 - F12 - d7e7b9c - opened PR with issue linkage and governance label
