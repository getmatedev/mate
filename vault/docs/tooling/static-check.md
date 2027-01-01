# Static Check and Structured Diagnostics

Research: [#90](https://github.com/getmatedev/mate/issues/90).
Implementation: [#169](https://github.com/getmatedev/mate/issues/169).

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
- Current: `Diagnostic` exposes message, one-based line and byte column; `analyze`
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
reported check/read failures. `--json` requires `--check`; checking conflicts with
`--manifest` and `--output`. The operation accepts one input file. Existing output
files must remain untouched on both success and failure.

Legacy compile/manifest option behavior, error text and analysis schema stay intact.
Existing analysis keeps its point-like diagnostics; the new check API owns full spans.

Related: [[features/022-static-check/checklist]], [[docs/language/component-manifest]], [[docs/language/mate-spec/known-gaps]].
