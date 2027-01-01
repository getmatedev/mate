# Structured Diagnostics in VSCode and Playground

Branch: `feature/editor-diagnostics`.
Research: [#90](https://github.com/getmatedev/mate/issues/90), strategy #86.
Implementation: [#174](https://github.com/getmatedev/mate/issues/174).
Core PR: [#175](https://github.com/getmatedev/mate/pull/175); normal promotion:
[#176](https://github.com/getmatedev/mate/pull/176); website:
[#27](https://github.com/getmatedev/website/pull/27).

## Authorized scope

On 2027-01-01 the maintainer approved full delivery across Mate and website: builds,
tests, validated VSIX packaging, commits/PRs, protected merges, npm publication and
website deployment verification. Global build exception 9 records this scope.
Baseline: main `2cb65e5`, public Mate 0.14.0; website main `57748f2`, using 0.13.0.
Work on the isolated website checkout; preserve unrelated local website changes.

Contract: [[docs/tooling/editor-diagnostics]]. Reuse the published checker while
preserving tolerant analysis, existing warnings and all Playground views.

## Implementation checklist

- [x] F0. Record the consumer contract, approved scope and execution traceability.
  - Created: 2027-01-01T20:52:48Z
  - Commits: `649efde`.
- [x] F1. Integrate structured checking into VSCode and its bundled runtime.
  - Created: 2027-01-01T20:52:48Z
  - Commits: `52f5afc`.
  - Tests first: real code/full Unicode range, empty/null ranges, preserved tolerant
    symbols/warnings, imported unsaved contracts, immediate clearing and host recovery.
  - Validation: four new assertions failed against legacy analyzer diagnostics;
    all 13 unit tests and installed VSCode 1.132 host passed after integration.
- [x] F2. Add Playground markers, diagnostic navigation and revision-owned state.
  - Created: 2027-01-01T20:52:48Z
  - Commits: `60ed859`.
  - Tests first: state invalidation, checker/schema failures, exact UTF-16 marker
    coordinates, keyboard navigation, rapid edits, remounts and mobile layout.
  - Validation: new state/marker tests failed before implementation; 15 Playground
    units and the complete 29-scenario browser suite pass. Screenshots verify readable
    source navigation at 320px, 390px and 768px. Production package build passes.
- [x] F3. Document, package and validate the integration candidate.
  - Created: 2027-01-01T20:52:48Z
  - Commits: `6952c7e`.
  - Regenerate affected assets; run required gates and both supported host versions;
    inspect VSIX contents and verify CI coverage before protected integration.
  - Validation: current/minimum hosts pass; packaged VSIX loads its own runtime from
    an isolated extraction. All three required PR gates pass. Existing CI includes
    every new test through its unit, packaging, host and browser scripts.
  - Evidence: [[docs/release/editor-diagnostics-validation]].

## Delivery follow-through

Completed: beta 0.15.0-beta.1 from `053f688` passed the isolated consumer before
normal promotion published 0.15.0 from `45a62d5`. Package provenance, the public
Playground, and exact-version matrix `53207582074` are verified. Website commits
`0409fe6`/`de309a7` and main/tag v1.6.0 `affad2d` adopt normal packages and the public
check/JSON guide; all 20 deployed browser scenarios pass. Evidence and the resolved
runner-capacity/ENOSPC interruptions are in [[docs/release/editor-diagnostics-validation]].
Close only implementation #174; research #90/#86 remains open.

## Progress Log

- 2027-01-01T20:52:48Z — F0 — `649efde` — Approved full delivery. Confirmed VSCode currently uses
  analyzer errors and Playground only catches thrown messages. Compiler rules and
  report schemas remain unchanged; consumers own display, invalidation and navigation.
- 2027-01-01 — F1 — `52f5afc` — Bundled checking now owns compiler errors; analyzer
  symbols and imported-contract warnings remain available. Real Unicode/CRLF reports,
  empty/null ranges and current VSCode host invalidation/recovery tests pass.
- 2027-01-01 — F2 — `60ed859` — Checker-owned state feeds full Monaco markers and
  accessible exact-range navigation. Pure conversion preserves UTF-16/empty/null
  ranges; 15 units and 29 browser scenarios pass, including 320–768px layouts.
- 2027-01-01 — F3 — `6952c7e` — Mandatory gates, both supported VSCode hosts and
  actual VSIX extraction/runtime verification pass. CI coverage is confirmed; core
  implementation is ready for protected integration and public consumer validation.
- 2027-01-01 — Delivery — `053f688`, `45a62d5`, website `0409fe6`/`de309a7`/`affad2d` —
  Beta/normal publication and isolated consumers passed; six-package provenance and
  three-platform 0.15.0 installation are verified. Website v1.6.0 deploys the guide
  and editor-enabled 0.15.0 runtime; all 20 production browser scenarios pass.

Related: [[docs/tooling/editor-diagnostics]], [[docs/tooling/static-check]], [[docs/tooling/playground-manifest]], [[docs/release/editor-diagnostics-validation]].
