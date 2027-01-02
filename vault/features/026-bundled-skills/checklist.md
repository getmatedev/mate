# Compiler-bundled Skills v1

Branch: `feature/bundled-skills`.
Research: [#90](https://github.com/getmatedev/mate/issues/90), phase 3.
Implementation: [#189](https://github.com/getmatedev/mate/issues/189).
Contract: [[docs/tooling/bundled-skills]].

## Authorized scope

The maintainer approved full delivery on 2027-01-02: native/WASM/dependent builds,
tests, commits/PRs, protected merges, beta/stable publication, public guide/adoption
and production verification. Global build exception 12 records this scope.
Baseline: Mate main `cbe0097`, public 0.17.0; website main `0933c5f`, v1.8.0.
Use the isolated website checkout and preserve unrelated local work.

## Implementation checklist

- [x] F0. Record the contract, source/version boundaries, authorization and follow-up issue.
  - Created: 2027-01-02T04:23:08Z
  - Commits: `47accb6`.
- [x] F1. Embed canonical guidance with deterministic catalog and build metadata.
  - Created: 2027-01-02T04:23:08Z
  - Commits: `bc07e16`.
  - Tests first: missing/ambiguous source sections, line-ending normalization,
    catalog completeness/order, canonical content parity, diagnostic-code coverage,
    executable language examples and immutable development/release metadata.
  - Validation: the initial test failed on the missing bundle/API. The executable
    examples then caught a preexisting two-root template example. Canonical examples
    now use a single root; stale pre-manifest wording in the props spec is corrected.
    All four guidance tests and the full 83-test native suite pass.
- [x] F2. Expose native CLI and JS/WASM guidance interfaces.
  - Created: 2027-01-02T04:23:08Z
  - Commits: `05244d0`.
  - Tests first: no-file/offline access, text/JSON output and exit codes, all mode
    conflicts, existing file behavior, invalid/NUL IDs, cleanup/recovery and
    native/facade/Node/browser equality.
  - Validation: native/API/assembly tests first failed on absent guidance flags/
    methods. Full setup and all 85 native, 14 API, 44 CLI, 31 browser and four
    runtime-package tests pass. Browser guidance remains available after going offline.
- [x] F3. Integrate release stamping, pre-publication validation and public probes.
  - Created: 2027-01-02T04:23:08Z
  - Commits: `12af35b`.
  - Tests first: mismatched/development version rejection, native/WASM guide parity,
    isolated public probes and compatibility-baseline opt-in behavior.
  - Bundled canonical Markdown is now a runtime build input: CI classification must
    require full validation for those source paths instead of treating them as docs-only.
  - Validation: release/CI tests first failed on the missing verifier and docs-only
    classification. The standalone policy fixture now includes the catalog while
    still installing no dependencies. All nine CI-policy and 41 release tests pass.
  - Actual local development artifacts are rejected before publication. Native and
    WASM rebuilt with local fixture version `0.0.0-beta.999` pass the parity gate;
    normal development artifacts were then regenerated and their identity verified.
    No synthetic release was published. The shared public probe also passes in the
    14-test real API suite after first failing on its missing module.
- [x] F4. Document, regenerate and pass all required delivery gates.
  - Created: 2027-01-02T04:23:08Z
  - Commits: `376b378`.
  - Required native/API/CLI/unit/browser/editor/VSIX/packaging/PR gates; all new
    tests must be included in CI. Record exact commands and immutable evidence.
  - Validation: all mandatory local gates and supported editor hosts pass; bundled
    language examples pass both checking and compilation. Exact commands/results
    and public opt-in requirements: [[docs/release/bundled-skills-validation]].

## Delivery follow-through

- [x] F5. Prepare public browser probe entries before Vite startup.
  - Created: 2027-01-02T05:37:35Z
  - Commits: `8090186`.
  - Red evidence: matrix `53254638630` passed Linux/Windows and Darwin native/API
    probes, but Darwin's browser failed fetching WASM after offline activation.
    Vite logged a reload for the newly created skills HTML entry at that point.
  - Fix and verification: create all inspection pages before starting the dev
    server; retain every assertion and the real offline check. Repeat cold public
    installation locally and the complete exact-version matrix on the fixed source.
  - Local validation: two fresh public 0.18.0 installations passed all enabled
    probes and dev/HMR/preview in 15.5s and 9.9s. Mandatory pre-push gates pass.
  - Hosted validation: complete matrix `53255637856` passed on the fixed source
    with bundled_skills, component_graph and project_check enabled. All downloaded
    Darwin/Linux/Windows reports contain passed native/facade/offline browser probes.

- [x] F6. Make complete-source HMR fixture saves atomic.
  - Created: 2027-01-02T06:03:27Z
  - Commits: `11c7f02`.
  - Red evidence: PR #192 run `53256867109` passed all native/API/editor checks and
    30 browser cases, but nested-app HMR observed `Mate 1:1: invalid Mate syntax`
    while an asynchronous fixture write truncated/replaced the app source.
  - Use same-directory temporary writes followed by rename for complete valid
    edits and restoration. Preserve the no-document-reload assertions and timeouts.
    Verify repeated focused HMR scenarios, the full browser suite and protected CI.
  - Local validation: 20 focused HMR repetitions pass (9.5s), all 31 browser cases
    pass (20.2s), and mandatory pre-push gates pass. Fixtures are restored cleanly.
  - Hosted validation: run `53259167251` passed the complete suite, including the
    previously failing HMR scenario and the native fixture isolated by F7.

- [x] F7. Serialize relocated-executable CLI fixtures.
  - Created: 2027-01-02T06:15:23Z
  - Commits: `9aecea6`.
  - Red evidence: run `53258172143` failed with Linux `ExecutableFileBusy`/ETXTBSY
    when executing the just-copied standalone binary alongside another test spawning
    native processes. Pure guidance tests and the other CLI test passed.
  - Serialize the two process/fixture cases with a test-local mutex, preserving the
    standalone copy and all assertions. Verify repeated native runs and protected CI.
  - Local validation: 20 repetitions of both CLI cases and the full 85-test native
    suite pass, followed by all mandatory pre-push gates.
  - Hosted validation: complete PR run `53259167251` passed on `9aecea6`.

Verify the public beta before normal promotion. Verify normal packages, provenance
and skills-enabled platform reports. Deliver a shared-source, compiler-verified
web guide, adopt the actual normal package set and verify production. Close only
the implementation follow-up; keep research #90 open.

Verified: beta/normal 0.18.0 packages, actual pre-publication guidance gates, isolated
consumers/signatures/provenance, fixed-source matrix `53255637856` on all three
platforms and website #30/v1.9.0 with 28 passing production scenarios. Core PRs
#190/#191 are merged. Evidence: [[docs/release/bundled-skills-validation]].

## Progress Log

- 2027-01-02T04:23:08Z — F0 — `47accb6` — Full delivery approved. Canonical sections will be
  embedded at build time; release metadata must be supplied before native/WASM
  builds because source package/Cargo versions are development placeholders.
- 2027-01-02 — F1 — `bc07e16` — Canonical sections are embedded with explicit
  build metadata. Drift/example tests exposed and repaired outdated documentation;
  the full native suite passes 83 cases.
- 2027-01-02 — F2 — `05244d0` — Standalone native CLI and JS/WASM guides pass
  exact-output, offline, argument/error and transport-cleanup tests; full setup,
  85 native, 14 API, 44 CLI and 31 browser cases pass.
- 2027-01-02 — F3 — `12af35b` — Release builders stamp the planned version and
  pre-publication native/WASM checks reject development/mismatched guidance. The
  real local stamped-build fixture passes and development artifacts are restored.
  Canonical docs force full CI; public matrices opt into bundled-skills probes.
- 2027-01-02 — F4 — `376b378` — Native/API/browser/editor/VSIX, release/package and
  mandatory pre-PR gates pass; validation records document exact local evidence and
  the required skills-enabled public platform checks.
- 2027-01-02 — F5 — `8090186` — Public probe entrypoints are written before Vite
  startup. Two cold local installs and complete fixed-source matrix `53255637856`
  pass; the original Darwin reload race remains recorded in `53254638630` evidence.
- 2027-01-02 — Delivery — `d7a91cd` (Mate), `5db955e` (website) — Normal 0.18.0 and
  website v1.9.0 are verified through public packages, exact-version platforms and
  production browsers. The test-only F5 follow-up completes the platform harness.
- 2027-01-02 — F6 — `11c7f02` — HMR fixtures publish complete files via atomic
  replacement; focused repetitions, full browsers and hosted CI pass.
- 2027-01-02 — F7 — `9aecea6` — Relocated-executable CLI fixtures serialize their
  copy/spawn boundary; repeated native tests and complete hosted CI pass.

Related: [[docs/tooling/bundled-skills]], [[docs/tooling/component-graph]], [[docs/tooling/static-check]], [[docs/language/mate-spec/known-gaps]].
