# Repair Plans v1

Branch: `feature/repair-plans`.
Research: [#90](https://github.com/getmatedev/mate/issues/90), phase 4.
Implementation: [#194](https://github.com/getmatedev/mate/issues/194).
Contract: [[docs/tooling/repair-plans]].

## Authorized scope

The maintainer approved full delivery on 2027-01-02: required native/WASM/dependent
builds/tests, protected PRs/merges, beta/stable publication, public package/platform
verification and website guide/adoption/production checks. Build exception 13 is saved.
Baseline: main `7d5506d`, public 0.18.0; website main `5db955e`, v1.9.0.
Preserve the original website checkout's unrelated changes; use the isolated checkout.

## Implementation checklist

- [x] F0. Record scope, schema, decision boundaries and implementation follow-up.
  - Created: 2027-01-02T11:17:07Z
  - Commits: `eea79ca`.
- [x] F1. Retain typed validator facts and implement native decision plans.
  - Created: 2027-01-02T11:17:07Z
  - Commits: `8f8c6cd`.
  - Tests first: three supported contexts, exact checker parity/first-error order,
    valid/unsupported/operational states, scopes/member writes, arity/spreads,
    shadow normalization, UTF-16/CRLF, identity and non-execution.
  - Validation: the initial native test failed on the missing API. Seven plan
    regressions and two internal context/transport tests pass; the complete native
    suite passes 94 tests. Existing check/graph/compile diagnostics remain compatible.
- [x] F2. Expose CLI/JS/WASM plans and update canonical bundled guidance.
  - Created: 2027-01-02T11:17:07Z
  - Commits: `36f43ac`.
  - Tests first: flag conflicts, stdout/stderr/exits, I/O errors, unchanged files,
    type/NUL handling, cleanup/recovery and native/facade/Node/browser equality.
  - Validation: missing CLI/API/assembly interfaces failed first. After full setup,
    all 97 native, 16 API, 45 CLI, 32 browser (21.5s) and four assembly tests pass.
    Bundled diagnostics include canonical repair-plan rules without changing guide IDs.
- [x] F3. Add shared public probes and complete candidate validation.
  - Created: 2027-01-02T11:17:07Z
  - Commits: `ba7e260`.
  - Wire probes into API/CI and exact-version platform dispatch; preserve older
    compatibility baselines. Run required native/API/CLI/unit/browser/editor/VSIX,
    package/release-policy and pre-PR gates. Record exact evidence.
  - Validation: the shared probe failed before implementation, then passed against
    actual native/facade/Node reports. All mandatory local/editor/VSIX/package gates
    pass; exact commands and CI/public requirements are in [[docs/release/repair-plans-validation]].

## Delivery follow-through

Verify beta package identity/content and isolated consumers before normal promotion.
Verify normal packages/provenance and repair-enabled platform reports, then publish
the compiler-verified web guide with actual normal dependencies and production checks.
Close only the implementation follow-up; research #90 remains open.

Verified: beta/normal 0.19.0 packages and isolated consumers/provenance; repair-enabled
matrix `53298480183` on all three native targets; website #31/v1.10.0 and 32 passing
production scenarios. Core PRs #195/#196 are merged. Evidence:
[[docs/release/repair-plans-validation]].

## Progress Log

- 2027-01-02T11:17:07Z — F0 — `eea79ca` — Full delivery approved. Plans require typed facts
  from validator error sites because invalid source has no validated graph. Existing
  diagnostic results, validation order and source rules remain the compatibility baseline.
- 2027-01-02 — F1 — `8f8c6cd` — Validators retain owned repair facts; deterministic
  native plans preserve checker diagnostics and exact source identity. All 94 native
  tests pass, including a proof that plan generation does not parse human messages.
- 2027-01-02 — F2 — `36f43ac` — CLI/JS/WASM reports and canonical diagnostics
  guidance pass native/facade/Node/browser and memory-boundary checks after setup.
- 2027-01-02 — F3 — `ba7e260` — Shared public repair probes run in API tests and
  opt-in platform verification. All local native/browser/editor/package/pre-PR
  gates pass; publication and deployed-guide verification follow protected PRs.
- 2027-01-02 — Delivery — `e83414a` (Mate), `fbab390` (website) — Normal 0.19.0 and
  website v1.10.0 are verified through actual packages, repair-enabled platforms and
  production browsers. Main push required a hosted-runner acquisition retry only.

Related: [[docs/tooling/repair-plans]], [[docs/tooling/static-check]], [[docs/tooling/bundled-skills]], [[docs/language/mate-spec/known-gaps]].
