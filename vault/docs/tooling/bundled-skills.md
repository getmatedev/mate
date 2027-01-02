# Compiler-bundled Skills v1

Research: [#90](https://github.com/getmatedev/mate/issues/90), phase 3.
Implementation: [#189](https://github.com/getmatedev/mate/issues/189).
Execution: [[features/026-bundled-skills/checklist]].
Status: published in normal 0.18.0, verified on all three native targets and adopted
by website #30/v1.9.0 with all 28 production browser scenarios passing.

## Decision

What: Ship offline, version-matched `language`, `diagnostics` and `graph` guides
inside the native compiler and WASM, with a discoverable catalog and JSON API.

Why: The installed toolchain should explain its own supported syntax and inspection
contracts. Agent consumers must not depend on newer website content or independently
maintained copies of language rules.

Where: compiler build inputs/native API/CLI/WASM, release version stamping and
verification, public package tests and website guide/adoption.

## Expected, current, gap, action

- Expected: installed native and JS/WASM runtimes return the same versioned guidance
  without network access, source input, config execution or runtime documentation files.
- Baseline: 0.17.0 exposes check/manifest/graph APIs. Native `Args` requires an input
  file; neither native nor the Node facade exposes `--skills` or `--skill`.
- Baseline gap: source package versions remain development placeholders, and release native/
  WASM builds currently happen before package metadata is synchronized. Cargo's
  internal 0.1.0 cannot identify a published Mate release.
- Current: native/JS/WASM guidance embeds canonical sections with explicit version/
  development metadata. Release builders stamp the planned version; the real
  native/WASM gate rejects development or mismatched output before publication.
  Public package/platform and deployed-guide verification is complete.
- Action: embed selected canonical documentation at Cargo build time. Stamp both
  release builders with the already validated preflight candidate; reject mismatched
  or development-marked guidance at the pre-publication boundary.
- Evidence: compiler `src/{main,build,lib,wasm}.rs`, `dev/runtime/index.js`, release
  workflow and `scripts/release/{runtime-package,sync-workspace-versions}.ts`, language
  spec, `diagnostics.rs` and existing native/API/CLI/browser fixtures.

## CLI contract

```bash
mate --skills
mate --skills --json
mate --skill language
mate --skill diagnostics --json
mate --skill graph
```

The facade delegates these global flags to the compiler; direct `matec` usage has
the same result. Guidance operations require no file and are mutually exclusive.
Combining them with input, check, graph, manifest, output or exclusion options is a
usage error. Existing file operations still require input. `--json` is accepted with
check, graph or either guidance operation.

Success exits 0, writes only catalog text/Markdown or one JSON value to stdout and
leaves stderr empty. Unknown/case-mismatched/empty/path-shaped skill IDs and invalid
CLI combinations exit 2 with stderr and empty stdout, including JSON mode. No files
are written, resolved as guidance IDs or executed. Human output identifies the Mate
version and marks development builds explicitly.

## API and schema 1

- Rust: `skill_catalog() -> SkillCatalog`, `skill_guide(id: &str) -> Option<SkillGuide>`.
- JS/WASM: `Matec().skills()` and `Matec().skill(id)` return matching reports.
- JS non-string IDs throw `TypeError`; unknown strings (including NUL/path text)
  throw `RangeError`. Failure does not poison the instance or leak transport memory.
- IDs are case-sensitive and fixed for v1: `language`, `diagnostics`, `graph`.

Catalog: `{ schemaVersion: 1, version, development, skills: [{ id, title, description }] }`.
Guide: `{ schemaVersion: 1, version, development, skill: { id, title, description,
sources: [{ path, start, end }], content } }`.

`version` identifies the compiled guidance bundle, not a caller-supplied parameter.
Public packages and standalone archives must report their exact release version with
`development: false`. Local builds without release metadata use the source compiler
package version with `development: true`. Runtime environment variables cannot
override embedded version/content. A cloned report may be modified by its caller
without changing future results.

## Canonical content and drift boundaries

The compiler owns a small allowlist of documentation sections, titles and summaries.
Build-time extraction reads those sections directly from `vault/docs/`, normalizes
CRLF to LF and embeds deterministic text in Cargo's generated output. Missing or
ambiguous boundaries fail the build. Repository absolute paths/timestamps do not
enter the public bundle. No generated bundle is hand-maintained or committed.

- `language`: state, props, supported template constructs, shadow directives and
  snippet composition from their normative spec sections.
- `diagnostics`: source-check schema/interfaces/codes plus project selection/report/
  exit contracts. It explains the first-error, UTF-16 and unknown-contract boundaries.
- `graph`: interfaces, node/edge coverage and snapshot identity from the graph contract.

Fix stale explanatory text and make embedded examples complete components as needed;
this does not introduce new language syntax or validation rules. Tests compile/check
embedded Mate examples, require every current diagnostic code in the guide and
compare emitted sections with their canonical sources. Catalog order, source metadata
and content are stable for the same build inputs.

## Versioning, verification and delivery

Release preflight determines the candidate before builders run. Native and WASM
builders receive `MATE_RELEASE_VERSION`; local builds use explicit development
metadata. Before publication, compare the actual native and WASM catalog/guide output
with the expected candidate and reject mismatches. Do not infer release identity
from Cargo's crate version or replace native facts in a JS wrapper.

Test CLI conflicts and file-operation compatibility, empty working directories,
determinism, content drift, embedded examples/codes, NUL/unknown IDs, allocation
cleanup/recovery, build-version identity and native/facade/Node/browser parity.
Exercise a shared public probe in workspace CI, then enable it for exact-version
public platform verification without breaking the historical 0.9.0 baseline.

Full delivery is approved: required native/WASM/assets/tests, protected beta/main
publication, real isolated consumers/signatures/provenance, three-platform verification
and public guide/package adoption with production browser checks. Research #90 remains
open; repair plans and checked patches are separate future scopes.

Related: [[docs/tooling/static-check]], [[docs/tooling/project-check]], [[docs/tooling/component-graph]], [[docs/language/mate-spec/README]], [[features/026-bundled-skills/checklist]].

Validation and public-delivery evidence: [[docs/release/bundled-skills-validation]].
