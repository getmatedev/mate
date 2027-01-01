# Single-file Static Check and Structured Diagnostics

Branch: `feature/static-check`.
Research: [#90](https://github.com/getmatedev/mate/issues/90), strategy #86.
Implementation: [#169](https://github.com/getmatedev/mate/issues/169).
Core PR: [#170](https://github.com/getmatedev/mate/pull/170); normal promotion: [#171](https://github.com/getmatedev/mate/pull/171).

## Authorized scope

On 2027-01-01 the maintainer explicitly approved full delivery in Mate: native/WASM
regeneration, required tests, commits/PRs, protected merges, publication and public
package verification. Global build exception 8 records this scope. The baseline is
main `66a69c9`, published 0.13.0. Website changes are outside this task.

Add a read-only, single-file checker using existing syntax/model/shadow validators,
stable diagnostic codes and UTF-16 ranges. Preserve compile/manifest failures and
tolerant editor analysis; no new lint/type rules or automatic repairs are introduced.

## Implementation checklist

- [x] F0. Define the schema, compatibility boundaries and execution traceability.
  - Created: 2027-01-01T18:37:40Z
  - Commits: `db41a60`.
- [x] F1. Add typed internal diagnostics and native checking.
  - Created: 2027-01-01T18:37:40Z
  - Commits: `b72c191`.
  - Tests first: real syntax/props/snippets/shadow failures, deterministic results,
    full UTF-16 spans, missing/EOF spans, non-execution and legacy behavior.
  - Native validation: 50 Cargo tests pass. A table covers 31 existing rule failures;
    the exported legacy Diagnostic remains constructible with its original fields.
- [x] F2. Expose CLI and JS/WASM check APIs.
  - Created: 2027-01-01T18:37:40Z
  - Commits: `f87fb66`.
  - Test stdout/stderr, exit codes, file/argument errors, option conflicts, untouched
    outputs, NUL-safe transport, native/WASM parity and instance recovery.
- [x] F3. Document and validate the delivery candidate.
  - Created: 2027-01-01T18:37:40Z
  - Commits: `5ebc076`.
  - Regenerate affected assets, run native/API/editor/browser and mandatory PR gates,
    verify packaging and that CI runs the new tests, then complete commit references.
  - Verified locally: full setup; 53 Cargo tests, 10 compiler API tests, 23 Playwright
    scenarios, 37 Jest tests/12 snapshots/16 Storybook cases, nine grammar-runtime
    tests, two highlighter tests, 41 Mate CLI tests, 10 Playground units, nine editor
    tests plus the installed VSCode host, and 38 release/packaging tests.
  - CI already discovers the new native, runtime, packaging and browser tests in
    `.github/workflows/tests.yml`. No new workflow step is required.

## Delivery follow-through

Completed: #170 published beta 0.14.0-beta.1 from `6f0f52f`; its isolated checker
consumer passed before #171 promoted normal 0.14.0 from `1246c79`. Normal consumer,
signature/provenance and exact-version Darwin/Linux/Windows matrix verification
passed. [[docs/release/static-check-validation]] records immutable source/run/tag
identity, the runner-acquisition retry and public evidence. Latest guidance is updated.

## Progress Log

- 2027-01-01T18:37:40Z — F0 — `db41a60` — Full delivery authorized. Existing validation errors
  carry only message/legacy coordinates; the checker will attach codes at their
  origin, not infer them from text. Preserve the exported legacy Diagnostic shape.
- 2027-01-01 — F1 — `b72c191` — Added typed/span-carrying internal diagnostics and
  the read-only native checker. All 50 Cargo tests pass, including 31 rule failures,
  Unicode/full ranges, legacy projection and NUL-safe JSON request handling. Sorting
  reserved binding candidates removes hash-set-dependent first-error selection.
- 2027-01-01 — F2 — `f87fb66` — CLI human/JSON modes, exits 0/1/2 and the JSON-request
  WASM API pass 53 Cargo tests and 10 real compiler API cases after full setup.
  Facade checks use a fresh isolated native binary; package assembly tests cover
  request preservation and allocation cleanup, including malformed response handling.
- 2027-01-01 — F3 — `5ebc076` — Documented the stable code catalog, CLI/JS contracts
  and scoped limitations. Setup and all listed native/API/browser/editor/PR gates
  passed; existing CI covers every new test. Implementation is ready for protected
  integration, publication and public-package verification.
- 2027-01-01 — Delivery — `6f0f52f`, `1246c79` — Beta/normal publication passed;
  normal 0.14.0 published via `53192304402/attempts/1`. Consumers passed in 34.0s
  (beta) and 33.2s (normal), with matching checker reports, recovery, preserved files
  and verified signatures. Exact-version matrix `53193744586` passed in attempt 1.

Related: [[docs/tooling/static-check]], [[docs/language/component-manifest]], [[docs/language/mate-spec/known-gaps]], [[docs/release/static-check-validation]].
