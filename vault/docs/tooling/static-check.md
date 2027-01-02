# Static Check and Structured Diagnostics

Research: [#90](https://github.com/getmatedev/mate/issues/90).
Implementation: [#169](https://github.com/getmatedev/mate/issues/169).

Availability: published in normal 0.14.0 after 0.14.0-beta.1. Public consumer,
provenance and exact-version platform evidence: [[docs/release/static-check-validation]].

Consumer integration is published in 0.15.0: [[docs/tooling/editor-diagnostics]]
records VSCode/Playground codes, full-range markers and source navigation. The public
[check/JSON guide](https://getmate.dev/docs/check) uses compiler-validated examples.

Directory aggregation is available in 0.16.0; [[docs/tooling/project-check]] defines
its separate report, nesting these single-file results without changing this schema.

[[docs/tooling/component-graph]] defines a read-only graph projection using these
same source diagnostics before exposing snapshot-scoped node identities and edges.

[[docs/tooling/repair-plans]] defines read-only decisions for selected diagnostics,
retaining exact checker results and requiring explicit choices about source changes.

## Decision

What: Add a read-only single-file check using the compiler's existing parser,
component-model and shadow validators, with versioned machine-readable diagnostics.

Why: CI, editors and agents need stable identities and real source ranges rather
than interpreting human messages or generating JavaScript to validate input.

Where: compiler `model.rs`, `snippets.rs`, `strategy.rs`, new diagnostics/check
modules, the native CLI and JS/WASM wrapper. Execution: [[features/022-static-check/checklist]].

## Expected, current, gap, action

- Expected: one validation core feeds compilation, manifests, editor analysis and
  a dedicated checker. Diagnostic codes describe existing rules and remain stable.
- Baseline (0.13.0): `Diagnostic` exposes message, one-based line and byte column; `analyze`
  projects a one-character UTF-16 range. The CLI exposes compilation and manifests.
  Validation stops at the first error.
- Gap: no dedicated checker, coded validation errors or full diagnostic spans.
- Action: introduce an internal coded/span-carrying error with a legacy projection;
  retain the exported Rust Diagnostic fields/constructor/display and existing
  compile/manifest/analyze contracts. Assign codes directly in validator branches.
- Evidence: `packages/compiler/dev/src/strategies/lit_strategy/{model,snippets,strategy,analysis,transform}.rs`,
  `packages/compiler/dev/tests/{props,snippets,shadow,analysis,manifest}.rs`,
  `packages/tree-sitter-mate/dev/grammar.js` and grammar corpus; props/snippet/shadow
  language contracts remain [[docs/language/mate-spec/02-props]],
  [[docs/language/mate-spec/05-snippets]] and [[docs/language/mate-spec/04-shadow-dom]].

## Check schema 1

```json
{
  "schemaVersion": 1,
  "source": { "file": "src/card.mate" },
  "ok": true,
  "diagnostics": []
}
```

Each diagnostic has `code`, `severity`, `message` and `range`. Range is a zero-based
UTF-16 `{start:{line,character},end:{line,character}}` with exclusive end. A missing
token can have an empty range; operational/request errors have `range: null`.
`source.file` is supplied metadata, not resolved by the library; it is null when
omitted and preserves an explicitly empty string.

V1 reports the first failure in existing compiler validation order (syntax/model,
then shadow), not an exhaustive lint list. Success means these checks passed, not
that JavaScript types, imports, runtime effects or cross-file contracts were verified.
All v1 diagnostics have severity `error`; manifest uncertainty information is not a
check failure. Unknown requiredness/emitted events remain unknown.

Codes are defined centrally as typed variants and assigned at the rule's origin.
Source-order/ordered selection must keep reports deterministic across native/WASM;
reserved names collected in a set must not produce random first errors.

## Interfaces

- Rust: `check_mate(source: &str, file: Option<&str>) -> CheckResult`.
- JS/WASM: `Matec().check(source, file?) -> CheckResult`.
- CLI: `mate file.mate --check [--json]`, delegated to
  `matec file.mate --check [--json]`.

Source validation failures are returned as reports, not thrown by the JS check API.
Wrong JS argument types throw `TypeError`. Native and WASM receive identical source
and optional filename metadata. The WASM bridge transports a JSON request so embedded
NUL characters cannot truncate the source before Rust can report them. NUL in source
is an input diagnostic with its real range; NUL in filename metadata is an input
metadata error without a source range. This matches the existing manifest boundary.

The checker parses and validates only: it never evaluates source/defaults/getters,
follows imports, resolves project configuration, generates JavaScript or writes files.

## CLI contract

| Result | Exit | Output |
| --- | --- | --- |
| Checks passed | 0 | Human success on stdout; JSON report in JSON mode |
| Invalid source / source NUL | 1 | Human diagnostics on stderr; JSON report on stdout in JSON mode |
| File read/UTF-8 failure | 2 | Human diagnostic on stderr; coded JSON report on stdout in JSON mode |
| Invalid CLI usage | 2 | Clap usage diagnostic on stderr before checking begins |

JSON mode writes one JSON value and no informational logs; stderr is empty for
reported check/read failures. `--json` requires `--check`, `--graph`, read-only
`--repair-plan`, or global guidance's `--skills`/`--skill`. Checking conflicts with
guidance operations, `--graph`, `--repair-plan`, `--manifest` and `--output`. The
single-file operation accepts one input file. Existing output
files must remain untouched on both success and failure.

Legacy compile/manifest option behavior, error text and analysis schema stay intact.
Existing analysis keeps its point-like diagnostics; the new check API owns full spans.

Human check locations use one-based UTF-16 line/character display. Legacy compilation
diagnostics retain their existing one-based line/byte-column representation.

## Stable code catalog

Match codes, not human message wording. Existing codes retain their meaning; new
rules require explicit contract/spec decisions. Defensive declaration/argument codes
may be preceded by `MATE_SYNTAX_INVALID` when parsing fails first.

| Code | Existing rule or boundary |
| --- | --- |
| `MATE_SYNTAX_INVALID` | Parser error or missing syntax |
| `MATE_BINDING_RESERVED` | Reserved compiler binding namespace |
| `MATE_PROPS_REPEATED` | More than one props declaration |
| `MATE_PROPS_PLACEMENT` | Intrinsic call outside its supported initialization position |
| `MATE_PROPS_INTRINSIC` | Unsupported use of the reserved props intrinsic |
| `MATE_PROPS_SHAPE` | Unsupported declaration/call shape |
| `MATE_PROPS_PATTERN` | Unsupported destructuring pattern |
| `MATE_PROPS_EMPTY` | Empty props declaration |
| `MATE_PROP_NAME` | Reserved/unsupported public input name |
| `MATE_PROP_DUPLICATE` | Duplicate input declaration |
| `MATE_PROP_CONFLICT` | Input conflicts with another component binding |
| `MATE_PROP_DEFAULT_DEPENDENCY` | Default references an unsupported dependency |
| `MATE_PROP_READONLY` | Write to a readonly prop |
| `MATE_IMPORT_SHAPE` | Unsupported Mate component import shape |
| `MATE_IMPORT_NAME` | Invalid component import alias |
| `MATE_IMPORT_DUPLICATE` | Duplicate component import alias |
| `MATE_SNIPPET_DECLARATION` | Missing declaration name/parameter list |
| `MATE_SNIPPET_NAME` | Reserved/unsupported snippet name |
| `MATE_SNIPPET_PARAMETER` | Reserved/unsupported parameter |
| `MATE_SNIPPET_PARAMETER_DUPLICATE` | Repeated parameter name |
| `MATE_SNIPPET_CONFLICT` | Snippet conflicts with another binding |
| `MATE_SNIPPET_READONLY` | Write to a snippet binding |
| `MATE_SNIPPET_PARAMETER_READONLY` | Write to a snippet parameter |
| `MATE_LOOP_BINDING` | Reserved/unsupported template loop binding |
| `MATE_RENDER_ARGUMENTS` | Missing render argument list |
| `MATE_RENDER_TARGET` | Unsupported render target expression |
| `MATE_RENDER_UNKNOWN` | Unknown render binding |
| `MATE_RENDER_NOT_SNIPPET` | Known non-renderable target |
| `MATE_RENDER_ARITY` | Wrong argument count for a known local snippet |
| `MATE_SNIPPET_CALL` | Snippet invoked as an ordinary function |
| `MATE_INPUT_RESERVED` | Reserved internal component input |
| `MATE_CHILDREN_CONFLICT` | Explicit and implicit children supplied together |
| `MATE_SHADOW_MODE` | Unsupported shadow mode |
| `MATE_SOURCE_NUL` | Unsupported NUL in source |
| `MATE_INPUT_FILE` | NUL in filename metadata |
| `MATE_INPUT_REQUEST` | Malformed JSON transport request |
| `MATE_IO_READ` | CLI file-read or UTF-8 decoding failure |

Related: [[features/022-static-check/checklist]], [[docs/language/component-manifest]], [[docs/language/mate-spec/known-gaps]], [[docs/release/static-check-validation]], [[docs/tooling/editor-diagnostics]].
