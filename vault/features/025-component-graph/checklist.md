# ComponentGraph v1

Branch: `feature/component-graph`.
Research: [#90](https://github.com/getmatedev/mate/issues/90), related #86/#87.
Implementation: [#184](https://github.com/getmatedev/mate/issues/184).

## Authorized scope

The maintainer approved full delivery on 2027-01-02: native/WASM/dependent builds,
tests, commits/PRs, protected merges, npm publication, public graph guide/adoption
and production verification. Global build exception 11 records the scope.
Baseline: Mate main `ba65fd3`, public 0.16.0; website main `c287023`, v1.7.0.
Use the isolated website checkout and preserve unrelated local changes.

Contract: [[docs/tooling/component-graph]]. Reuse validated source facts; preserve
existing check/manifest/analyze behavior. IDs belong to a source/graph snapshot.

## Implementation checklist

- [x] F0. Record the schema, identity/coverage boundaries, authorization and issue links.
  - Created: 2027-01-02T01:46:37Z
  - Commits: `7aa2eca`.
- [x] F1. Add native graph projection and deterministic fingerprints.
  - Created: 2027-01-02T01:46:37Z
  - Commits: `0933252`.
  - Tests first: node/edge integrity, lexical scopes/shadowing, Unicode/CRLF, imports,
    optional renders, source/metadata identity, non-execution and strict invalid input.
  - Validation: the initial native graph test failed on the missing API. All 75
    existing/new native tests passed, then the focused graph suite passed eight
    cases after adding alias/raw-specifier/unknown-arity coverage.
  - Implementation: checker and graph share a validated tree internally, preserving
    check reports while avoiding duplicate parsing. SHA-256 fingerprints use sha2 0.10.9.
- [x] F2. Expose native CLI and JS/WASM graph interfaces.
  - Created: 2027-01-02T01:46:37Z
  - Commits: `1cd786c`.
  - Tests first: mode conflicts, stdout/stderr/exits, file errors, NUL-safe transport,
    allocation cleanup/recovery and native/facade/Node/browser report equality.
  - Validation: CLI/API/package tests failed before integration. After full setup,
    all 79 native, 13 compiler API, 43 Mate CLI, 30 browser and four runtime-package
    tests pass. Node standard-library digests independently match both fingerprints.
  - CLI boundary: `--graph` explicitly conflicts with `--exclude`; relying only on
    that option's `requires=check` allowed a conflicting inspection mode through.
- [x] F3. Document, regenerate and validate the delivery candidate.
  - Created: 2027-01-02T01:46:37Z
  - Commits: `1b24235`.
  - Required native/API/browser/editor/packaging/PR gates; shared public graph probe
    exercised in CI and enabled for the exact-version native platform matrix.
  - Test plan: exercise one shared black-box graph probe against workspace native
    and facade entrypoints before enabling it for public packages. Verify exact
    UTF-8 fingerprints, edge integrity/targets, checker diagnostics, no execution
    or writes, recovery and operational exits; retain the legacy public baseline.
  - Validation: shared probe first failed on the missing module, then passed against
    real native/facade/WASM entrypoints. All required local gates and both editor
    hosts pass; results and exact CI commands are in [[docs/release/component-graph-validation]].

## Delivery follow-through

Verify a published beta consumer before normal promotion. Verify normal packages,
provenance and graph-enabled native platform reports. Add a shared-source, compiler-
verified graph guide, adopt the actual normal package set and run production tests.
Record immutable evidence and close only the implementation follow-up; keep research
#90/#86/#87 open. Hosting deployment success must be observed on the public site.

Verified: beta/normal 0.17.0 packages, source/tag/run provenance and isolated consumers;
graph/project-enabled matrix `53240118277` on all three native targets; website
#29/v1.8.0 with 24 passing production scenarios. Core PRs #185/#186 are merged.
Immutable evidence: [[docs/release/component-graph-validation]].

## Progress Log

- 2027-01-02T01:46:37Z — F0 — `7aa2eca` — Full delivery approved. Existing source facts provide
  scoped declarations and resolved definition ranges; graph v1 adds explicit links
  and snapshot-scoped identities without introducing new language/type rules.
- 2027-01-02 — F1 — `0933252` — Native projection and standard SHA-256 fingerprints
  pass graph/scope/hash/diagnostic tests. Validation returns its tree internally for
  source-fact reuse while keeping existing check reports and source rules intact.
- 2027-01-02 — F2 — `1cd786c` — CLI and NUL-safe JS/WASM graph interfaces pass
  native/facade/Node/browser parity and independent fingerprint checks. Shared
  transport cleanup preserves checker behavior and recovers from failures.
- 2027-01-02 — F3 — `1b24235` — Local native/API/browser/editor/VSIX and pre-PR
  gates pass. Shared public graph probes run in compiler API tests; exact-version
  public matrices require explicit `component_graph=true` after publication.
- 2027-01-02 — Delivery — `2414b28` (Mate), `0933c5f` (website) — Normal 0.17.0 and
  website v1.8.0 are verified with public graph/platform and production tests.

Related: [[docs/tooling/component-graph]], [[docs/tooling/static-check]], [[docs/language/component-manifest]], [[docs/language/mate-spec/known-gaps]], [[docs/release/component-graph-validation]].
