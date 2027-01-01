# Static Check Release Validation

## Delivered scope

What: The single-file checker and structured diagnostics shipped in normal 0.14.0,
following 0.14.0-beta.1, for implementation #169 and research #90.

Why: Validate existing Mate rules through stable codes and UTF-16 reports, with
read-only CLI behavior and matching Rust/JS/WASM contracts for CI and tooling.

Where: [[features/022-static-check/checklist]], [[docs/tooling/static-check]], compiler
validators/CLI/WASM and their tests. Full delivery was explicitly approved under
global build exception 8, in Mate only.

## Publication identity

Implementation [#170](https://github.com/getmatedev/mate/pull/170) merged to beta at
`6f0f52f827b470fbd1377f702f6939ee6fa8e1b0`. Native-beta
[53189992080](https://github.com/getmatedev/mate/actions/runs/53189992080), attempt 1,
published [0.14.0-beta.1](https://github.com/getmatedev/mate/releases/tag/v0.14.0-beta.1)
at 2027-01-01T19:53:38Z. The isolated beta consumer passed before promotion.

Promotion [#171](https://github.com/getmatedev/mate/pull/171) merged to main at
`1246c7947c5c155db750cd3755a6d0a9cb0191ec`. Native-main
[53192304402](https://github.com/getmatedev/mate/actions/runs/53192304402), attempt 1,
published [0.14.0](https://github.com/getmatedev/mate/releases/tag/v0.14.0) at
2027-01-01T20:09:54Z. Both tags match their immutable tested source commits.

| Stage | Evidence | Result |
| --- | --- | --- |
| Implementation PR CI | [53186903218](https://github.com/getmatedev/mate/actions/runs/53186903218) | Passed |
| Beta-push Tests | [53187854281](https://github.com/getmatedev/mate/actions/runs/53187854281), attempt 2 | Passed |
| Main promotion CI | [53188006261](https://github.com/getmatedev/mate/actions/runs/53188006261) | Passed |
| Main-push Tests | [53191562588](https://github.com/getmatedev/mate/actions/runs/53191562588) | Passed |
| Main dispatcher | [53192288721](https://github.com/getmatedev/mate/actions/runs/53192288721) | Passed |
| Exact 0.14.0 public-install matrix | [53193744586](https://github.com/getmatedev/mate/actions/runs/53193744586), attempt 1 | Passed |

The initial beta-push run could not acquire its macOS ARM64 runner and that job was
cancelled without executing tests. A failed-job retry completed the actual push
check successfully; no code or branch-protection changes were required.

## Public consumer and platform verification

All six packages were verified at `latest=0.14.0`, `beta=0.14.0-beta.1`, with exact
internal Mate dependencies. The isolated beta consumer passed in 34.0s total;
the normal consumer passed in 33.2s total. Module paths were checked to stay outside
the workspace dependency graph.

The dedicated check proof verifies:

- Identical native CLI, Mate facade, compiler API and Mate API reports for six sources.
- Stable codes, exact full UTF-16 spans, invalid syntax, readonly props, render arity,
  shadow modes, empty input and NUL input without truncation.
- Exit codes 0/1/2, human/JSON modes, missing-file reports, conflict rejection and
  preserved source/output files.
- Both public JS APIs in real browsers through Vite development and production
  preview, including recovery and compatibility with compile/analyze/manifest.
- Existing props, snippets, Shadow DOM, canonical starter and HMR regressions.

Signature auditing verified 21 entries with zero invalid/missing entries for each
consumer. All six normal-package attestations match `refs/heads/main`,
`workflow_dispatch`, `release.yml`, source `1246c79`, registry package digests and
`53192304402/attempts/1`; beta evidence matches its corresponding beta source/run.

The exact-version matrix passed on Darwin ARM64, Linux x64 GNU and Windows x64 MSVC.
Downloaded reports verify 0.14.0 native archives/checksums/execution and public
create/dev/HMR/build/preview. Starter provenance remains 0.1.1 at
`95d69afd7232b5a94667f1166ba2d36f9d3edc3c`.

Raw records: `.release-validation/static-check-0.14.0-beta.1/`,
`.release-validation/static-check-0.14.0/` and `.release-validation/ci-53193744586/`.
The inherited `props-shadow-proof.json` contains a dedicated `check` section.

## Compatibility and verification decisions

- Codes are typed at validator failure sites; they are not inferred from human text.
  An internal coded/span-carrying wrapper projects back to the unchanged public Rust
  Diagnostic fields/constructor/display for legacy entry points.
- Check ranges use full zero-based UTF-16 spans. Legacy analysis retains its previous
  point-like ranges and compilation retains its existing line/byte-column text.
- The checker preserves fail-fast validation order and unknown contracts. Success
  does not claim JS type checking, runtime correctness or resolved imports.
- A JSON request across WASM's C-string boundary preserves embedded NUL until Rust
  reports its exact range. The same runtime remains usable after errors.
- Reserved names collected in a set are sorted before error selection so equivalent
  native/WASM inputs cannot yield hash-dependent first-error messages.
- 53 Cargo tests, 10 compiler API tests, 23 browser scenarios, editor units/host,
  package cleanup tests and all required local/CI gates passed.

Related: [[features/022-static-check/checklist]], [[docs/tooling/static-check]], [[docs/language/mate-spec/known-gaps]], [[docs/language/component-manifest]], [[docs/release/stable-publication]], [[docs/release/editor-diagnostics-validation]].
