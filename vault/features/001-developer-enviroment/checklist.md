# Developer Enviroment Checklist

## Recommended Execution Order
- [x] O1. F0 Git setup.
  - Commits: c13b5b0, 34394fe
- [x] O2. F1-F4 command contract and architecture boundaries.
  - Commits: 761e102
- [x] O3. F14 test harness baseline (parser/routing/errors) to enable TDD loop for all commands.
  - Commits: e247208, e494fa4
- [x] O4. F2 version command aliases (`version`, `--version`, `-V`) as smallest green path.
  - Commits: e247208
- [x] O5. F5-F8 `mate run` vertical slice (`run` -> stdout -> `--out` -> `--watch`).
  - Commits: d71d165, e494fa4
- [x] O6. F12 `mate build` command routing and exit propagation.
  - Commits: e494fa4
- [x] O7. F9 `mate dev` routing and startup behavior.
  - Commits: e494fa4
- [x] O8. F10 preview command baseline (`--open`, `--port`).
  - Commits: 7790ace
- [x] O9. F11 HMR patch path (unit first, then e2e, then border fallback).
  - Commits: 64b5fd9, d3d54c0
- [x] O10. F13 scaffold (`mate create`) after dev/build paths are stable.
  - Commits: 34e88ba, bafc19b
- [x] O11. F15 Playwright validation of dev environment and rendered components.
  - Commits: e426d6c, d3d54c0
- [x] O12. F16 docs sync and F17 final validation/close.
  - Commits: fc2d92d, d3d54c0, 73ccde1
- [x] O13. F20 template-first scaffold migration (`mate create` without post-mutation fragility).
  - Commits: pending

## Git Setup
- [x] F0. Create feature branch `feature/developer-enviroment` before starting implementation.
  - Commits: c13b5b0, 34394fe

## CLI Command Surface
- [x] F1. Define command contract for `mate create`, `mate dev`, `mate build`, `mate run`, `mate preview`, `mate version`.
  - Commits: 761e102
- [x] F2. Add `mate version` command and keep `--version` and `-V` aliases.
  - Commits: e247208

## Architecture
- [x] F3. Route project commands in Node CLI layer and keep Rust as compilation engine.
  - Commits: 761e102
- [x] F4. Keep explicit component imports in v1 (no auto-discovery).
  - Commits: 761e102

## Run Command
- [x] F5. Implement `mate run <file.mate>` with validation and compiler invocation.
  - Commits: d71d165
  - [x] F5.1 Unit (red): add failing tests for file validation, extension validation, and compile invocation contract.
  - [x] F5.2 Border (red): add failing tests for missing file, invalid path, and compile error propagation.
  - [x] F5.3 Green: implement minimal code to pass F5.1 and F5.2.
- [x] F6. Print compiled JS to `stdout` by default.
  - Commits: d71d165
  - [x] F6.1 Unit (red): add failing tests asserting stdout output when `--out` is absent.
  - [x] F6.2 Border (red): add failing tests for empty output and stderr/stdout separation.
  - [x] F6.3 Green: implement minimal code to pass F6.1 and F6.2.
- [x] F7. Write output file only when `--out <file.js>` is provided.
  - Commits: d71d165
  - [x] F7.1 Unit (red): add failing tests asserting writes only with `--out`.
  - [x] F7.2 Border (red): add failing tests for unwritable directories and invalid output path.
  - [x] F7.3 Green: implement minimal code to pass F7.1 and F7.2.
- [x] F8. Add `--watch` mode for incremental recompilation.
  - Commits: e494fa4
  - [x] F8.1 Unit (red): add failing tests for file-watch trigger and recompilation flow.
  - [x] F8.2 Border (red): add failing tests for rapid consecutive changes and deleted input file.
  - [x] F8.3 Green: implement minimal code to pass F8.1 and F8.2.

## Dev and Preview
- [x] F9. Implement `mate dev` using Vite + Mate plugin.
  - Commits: e494fa4
  - [x] F9.1 Unit (red): add failing tests for command routing and Vite spawn arguments.
  - [x] F9.2 Border (red): add failing tests for missing config and Vite startup failure handling.
  - [x] F9.3 Green: implement minimal code to pass F9.1 and F9.2.
- [x] F10. Implement `mate preview <file.mate>` with `--open` and `--port`.
  - Commits: 7790ace
  - [x] F10.1 Unit (red): add failing tests for argument parsing (`--open`, `--port`) and preview routing.
  - [x] F10.2 Border (red): add failing tests for invalid port, in-use port, and invalid file extension.
  - [x] F10.3 Green: implement minimal code to pass F10.1 and F10.2.
- [x] F11. Implement HMR for `.mate` without full page reload when patchable.
  - Commits: 64b5fd9, d3d54c0
  - [x] F11.1 Unit (red): add failing tests for patchable update path without tag redefinition.
  - [x] F11.2 E2E (red): add failing browser test asserting component updates without full page reload.
  - [x] F11.3 Border (red): add failing tests for non-patchable updates and component-level fallback behavior.
  - [x] F11.4 Green: implement minimal code to pass F11.1, F11.2, and F11.3.
  - [x] F11.5 Refactor compiler output to stop emitting `customElements.define(...)` directly.
  - [x] F11.6 Emit component module exports (`tagName`, component class) for runtime registration.
  - [x] F11.7 Add runtime `defineComponent`/`registerOrPatch` helper with idempotent define behavior.
  - [x] F11.8 Integrate runtime registration into `mate dev`, `mate preview`, and build pipeline.
  - [x] F11.9 Add compatibility tests to verify production registration still works without compile-time define.

## Build
- [x] F12. Implement `mate build` using Vite build pipeline.
  - Commits: e494fa4
  - [x] F12.1 Unit (red): add failing tests for build command routing.
  - [x] F12.2 Border (red): add failing tests for build failures and non-zero exit code propagation.
  - [x] F12.3 Green: implement minimal code to pass F12.1 and F12.2.

## Create
- [x] F13. Implement `mate create <app>` scaffold using Vite.
  - Commits: 34e88ba, bafc19b
  - [x] F13.1 Unit (red): add failing tests for app name parsing and template command generation.
  - [x] F13.2 Border (red): add failing tests for existing directory, invalid app name, and install failure.
  - [x] F13.3 E2E (red): add failing scaffold smoke test validating generated project boots.
  - [x] F13.4 Green: implement minimal code to pass F13.1, F13.2, and F13.3.

## Tests and Docs
- [x] F14. Add CLI tests for parsing, routing, and `run` output behavior.
  - Commits: e247208, e494fa4
  - [x] F14.1 Unit (red): create initial failing parser/routing suite.
  - [x] F14.2 Border (red): include unknown command, missing args, and invalid flag permutations.
  - [x] F14.3 Green: finalize CLI test harness and make suite pass.
- [x] F15. Validate dev environment starts and renders Mate components using Playwright.
  - Commits: e426d6c, d3d54c0
  - [x] F15.1 E2E (red): start `mate dev` and wait for dev server ready.
  - [x] F15.2 E2E (red): open app URL with Playwright and assert target custom element is defined.
  - [x] F15.3 E2E (red): assert rendered output is visible (including shadow DOM content when applicable).
  - [x] F15.4 Green: implement missing runtime/integration behavior so Playwright checks pass.
- [x] F16. Document CLI usage and clarify that `tsc` does not compile `.mate`.
  - Commits: fc2d92d

## Completion
- [x] F17. Final validation pass and checklist close.
  - Commits: d3d54c0, 73ccde1
- [x] F18. Create GitHub pull request after checklist completion.
  - Commits: 4458fc8
- [x] F19. Ensure feature tests are wired into CI workflows.
  - Commits: 8119d65, f1064bb

## Template-first Scaffold Migration
- [x] F20. Replace `create-vite + setupMateProject` with a template-first scaffold copy flow.
  - Commits: pending
  - [x] F20.1 Unit (red): add failing tests for template copy orchestration and placeholder interpolation contract.
  - [x] F20.2 Border (red): add failing tests for missing template files, copy failures, and existing target directory conflicts.
  - [x] F20.3 E2E (red): update scaffold smoke test to assert Mate-native defaults (`app.mate`, `counter.mate`, logo, links) and absence of Vite defaults (`counter.ts`, `src/assets`).
  - [x] F20.4 Green: implement template directory (`packages/mate/templates/default`) and copy pipeline in `mate create`.
  - [x] F20.5 Refactor: remove inline scaffold string blobs from `create.js` and centralize source-of-truth in template files.
  - [x] F20.6 Verify: run `bun run --filter @getmate/mate test` and validate generated app boots with `bun dev`.
  - [x] F20.7 Define explicit `ImportAlias -> tagName` mapping contract for Mate component rewrites.
  - [x] F20.8 Unit (red): add failing tests for named import rewrite baseline.
  - [x] F20.9 Unit (red): add failing tests for named import alias rewrite (`Counter as Clicker`).
  - [x] F20.10 Unit (red): assert rewrite output removes unresolved alias tags.
  - [x] F20.11 E2E (red): assert scaffold counter source uses reactive interpolation (`${this.count}`) and avoids literal `{count}`.
  - [x] F20.12 Green: implement deterministic alias parsing in Vite plugin rewrite.
  - [x] F20.13 Verify: run `bun run --filter @getmate/vite-plugin test` and `bun run --filter @getmate/mate test`.

## Progress Log
- 2026-05-22 — F0 — c13b5b0 — Created feature branch and committed checklist baseline.
- 2026-05-22 — F1/F3/F4 — 761e102 — Defined CLI contract and architecture boundaries for v1.
- 2026-05-22 — F2/F14.1/F14.2/F14.3 — e247208 — Added CLI parser/routing tests and version command aliases.
- 2026-05-22 — F5/F6/F7 — d71d165 — Implemented `mate run` with stdout default and explicit `--out` writes.
- 2026-05-22 — F8/F9/F12/F14 — e494fa4 — Added run watch mode and routed dev/build commands through Vite with tests.
- 2026-05-22 — F10 — 7790ace — Implemented `mate preview` routing with `--open` and `--port` validation/tests.
- 2026-05-22 — F13.1/F13.2/F13.4 — 34e88ba — Implemented `mate create` scaffolding command with validation and tests.
- 2026-05-22 — F13.3 — bafc19b — Added e2e scaffold smoke test validating generated Vite project files.
- 2026-05-22 — F16 — fc2d92d — Updated CLI docs and clarified `.mate` compilation path is not `tsc`.
- 2026-05-22 — F15 — e426d6c — Added Playwright dev-environment validation for Mate component rendering.
- 2026-05-22 — F11.5/F11.6/F11.7/F11.8/F11.9 — 64b5fd9 — Switched `.mate` runtime registration to plugin-managed define/patch with compatibility tests.
- 2026-05-22 — F11.1/F11.2/F11.3/F11.4/F17 — d3d54c0 — Added runtime patch tests, HMR acceptance wiring, and browser verification without full reload.
- 2026-05-22 — F19 — 8119d65, f1064bb — Wired Mate CLI, Vite plugin, and Playwright tests into CI workflow and fixed jest scope for CI unit runs.
- 2026-05-22 — F20/F20.1-F20.13 — pending — Migrated `mate create` to template-first scaffolding and fixed import-alias rewrite mapping for custom elements.
