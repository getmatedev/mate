# Project Checking v1

Branch: `feature/project-check`.
Research: [#90](https://github.com/getmatedev/mate/issues/90), related #72/#86.
Implementation: [#179](https://github.com/getmatedev/mate/issues/179).
Core: [#180](https://github.com/getmatedev/mate/pull/180); normal promotion:
[#181](https://github.com/getmatedev/mate/pull/181); website:
[#28](https://github.com/getmatedev/website/pull/28).

## Authorized scope

The maintainer explicitly approved full delivery on 2027-01-01: native/WASM and
dependent builds, tests, commits/PRs, protected merges, npm publication and website
guide/adoption/deployment verification. Global build exception 10 records this scope.
Baseline: Mate main `425b70e`, public 0.15.0; website main `affad2d`, v1.6.0.
Use the isolated website checkout and preserve unrelated local website changes.

Contract: [[docs/tooling/project-check]]. Validate discovered files independently,
reuse existing source diagnostics, and keep a separate aggregate report shape.

## Implementation checklist

- [x] F0. Define discovery/report/exit contracts and execution traceability.
  - Created: 2027-01-01T22:53:58Z
  - Commits: `0b2a137`.
- [x] F1. Add deterministic native project discovery and aggregate checking.
  - Created: 2027-01-01T22:53:58Z
  - Commits: `c3e9b42`.
  - Tests first: pure exclusions and path boundaries; real mixed/empty/nested trees,
    Unicode, errors with continued checking, symlinks, UTF-8 failures and no writes.
  - Fixture boundary: APFS rejects non-UTF-8 filenames before discovery. A pure Unix
    path-conversion test covers rejection locally; the real filename fixture runs
    on Linux CI, which supports those names.
  - Validation: all 64 native tests pass locally. Dev/test debug info and incremental
    compilation were disabled through environment variables to fit available disk;
    the same tests run with ordinary profiles in CI.
- [x] F2. Integrate native/Node CLI routing and public contract documentation.
  - Created: 2027-01-01T22:53:58Z
  - Commits: `efd0e72`.
  - Tests first: JSON/human streams, exits 0/1/2, option conflicts, file-mode compatibility,
    exact native/facade aggregate equality and WASM parity for each checked source.
  - Validation: two native directory CLI cases and the new packaged-runtime case
    failed before integration/regeneration. All 67 native tests pass; full setup then
    passed all 11 compiler API and 42 Mate CLI tests. The former directory-as-file-error fixture
    now belongs to the aggregate contract; missing/invalid-UTF-8 file checks remain.
- [x] F3. Regenerate affected artifacts and validate the delivery candidate.
  - Created: 2027-01-01T22:53:58Z
  - Commits: `6622252`.
  - Run native/API/editor/browser/packaging and mandatory PR gates. Ensure directory
    checks run in CI and in the exact-version public native platform matrix.
  - Validation: full setup, 67 native tests, 11 compiler API, 42 CLI, 29 browser,
    13 editor units/both hosts/VSIX, 15 Playground units and all mandatory gates pass.
    CI policy/release checks pass, including a serial retry after parallel timeouts.
  - CI: the shared project probe runs in compiler API tests and is required by the
    opt-in `project_check` public matrix input. Evidence: [[docs/release/project-check-validation]].

## Delivery follow-through

Completed: #180/#181 published beta 0.16.0-beta.1 and normal 0.16.0; isolated consumers,
provenance and project-enabled matrix `53222347185` passed. Website commits `1837b91`
and `d79c0d0`, merged/tagged v1.7.0 at `c287023`, adopt normal packages and the guide;
CI/Release passed. After a maintainer deployment relaunch, production serves 0.16.0
and all 20 live browser scenarios pass (13.4s). Details and resolved interruptions:
[[docs/release/project-check-validation]]. Close only #179; research #90/#72/#86 stays open.

## Progress Log

- 2027-01-01T22:53:58Z — F0 — `0b2a137` — Full delivery approved. Existing CLI delegates paths
  unchanged but native checking reads one file. Project discovery will be native-only,
  with an explicit aggregate schema and existing CheckResult records per file.
- 2027-01-01 — F1 — `c3e9b42` — Added native discovery, pure path selection and the
  aggregate result. All 64 local native tests pass; the real non-UTF-8 filename
  fixture is Linux-only because APFS rejects its creation.
- 2027-01-01 — F2 — `efd0e72` — CLI directory/JSON/human modes and repeatable path
  exclusions pass 67 native tests. Full setup regenerated native/WASM/Playground/editor
  assets; 11 real compiler API and 42 Mate CLI tests pass, preserving file behavior.
- 2027-01-01 — F3 — `6622252` — Mandatory gates, native/API/browser/editor/VSIX checks
  passed. Shared project verification is covered in CI and wired to an explicit
  project-enabled public matrix. Candidate is ready for protected integration.
- 2027-01-02 — Delivery — `02b65c2`, `c8daf7a`, website `1837b91`/`d79c0d0`/`c287023` —
  Beta/normal package consumers and provenance passed. All three exact-version
  reports include successful native/facade project probes. Website v1.7.0 deploys
  the 0.16.0 guide/runtime; all 20 production browser scenarios passed after relaunch.

Related: [[docs/tooling/project-check]], [[docs/tooling/static-check]], [[docs/language/mate-spec/known-gaps]], [[docs/release/project-check-validation]].
