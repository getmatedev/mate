# Single-file Static Check and Structured Diagnostics

Branch: `feature/static-check`.
Research: [#90](https://github.com/getmatedev/mate/issues/90), strategy #86.
Implementation: [#169](https://github.com/getmatedev/mate/issues/169).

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
- [~] F2. Expose CLI and JS/WASM check APIs.
  - Created: 2027-01-01T18:37:40Z
  - Test stdout/stderr, exit codes, file/argument errors, option conflicts, untouched
    outputs, NUL-safe transport, native/WASM parity and instance recovery.
- [ ] F3. Document and validate the delivery candidate.
  - Created: 2027-01-01T18:37:40Z
  - Regenerate affected assets, run native/API/editor/browser and mandatory PR gates,
    verify packaging and that CI runs the new tests, then complete commit references.

## Delivery follow-through

After implementation completion, integrate through beta and main with green checks.
Verify actual published versions, checker behavior in isolated public consumers,
native/WASM parity, provenance and the exact-version platform matrix. Persist release
evidence and current usage guidance. Publication planning remains authoritative.

## Progress Log

- 2027-01-01T18:37:40Z — F0 — `db41a60` — Full delivery authorized. Existing validation errors
  carry only message/legacy coordinates; the checker will attach codes at their
  origin, not infer them from text. Preserve the exported legacy Diagnostic shape.
- 2027-01-01 — F1 — `b72c191` — Added typed/span-carrying internal diagnostics and
  the read-only native checker. All 50 Cargo tests pass, including 31 rule failures,
  Unicode/full ranges, legacy projection and NUL-safe JSON request handling. Sorting
  reserved binding candidates removes hash-set-dependent first-error selection.

Related: [[docs/tooling/static-check]], [[docs/language/component-manifest]], [[docs/language/mate-spec/known-gaps]].
