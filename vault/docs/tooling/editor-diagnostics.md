# Structured Editor Diagnostics

Research: [#90](https://github.com/getmatedev/mate/issues/90), strategy #86.
Implementation: [#174](https://github.com/getmatedev/mate/issues/174).
Execution: [[features/023-editor-diagnostics/checklist]].
Status: published in normal 0.15.0 after 0.15.0-beta.1. The public
[check/JSON guide](https://getmate.dev/docs/check) and deployed editor integration are
verified in [[docs/release/editor-diagnostics-validation]].

## Decision

What: Consume schema 1 `compiler.check()` diagnostics in VSCode and Playground,
preserving compiler-owned codes and full UTF-16 ranges.

Why: The checker is published in 0.14.0, but VSCode still presents the tolerant
analyzer's point-like errors and Playground presents only thrown message strings.
People need accurate Problems entries, editor markers and source navigation.

Where: `packages/vscode-mate`, `packages/playground/src`, their unit/host/browser
tests, and the website check guide and package adoption.

## Compatibility and ownership

- The compiler's existing checker is the sole source of compiler errors. Consumers
  do not parse messages, invent codes, add lint rules or change validation order.
- Preserve `analyze()` for partial symbols, completions, hover and definitions in
  incomplete documents. Its legacy diagnostics must not duplicate checker errors.
- Preserve VSCode's separate imported-component warnings. Unavailable or invalid
  imported contracts do not establish warnings; unsaved open documents take
  precedence over disk. These warnings do not become compiler check failures.
- Keep the check report, manifest and analysis schemas unchanged. An unsupported
  schema/runtime failure is a tooling error, never a fabricated compiler code.
- Inputs are the exact current source. The checker remains read-only; imports,
  JavaScript types, requiredness and emitted-event contracts are not inferred.

## VSCode

- Bundle both `analyze` and `check` from one compiler instance in the VSIX. No
  installed project compiler is required. Preserve VSCode 1.82+ support.
- Cache analysis/check results by URI and source. Diagnostics use `source: Mate`,
  the exact code/message/severity and zero-based UTF-16 exclusive-end ranges.
- A null source range uses a document-level empty anchor only because VSCode
  requires a Range; append `(no source location)` rather than implying a token span.
  Empty compiler ranges stay empty. Compiler report data itself is not rewritten.
- Clear the owned diagnostic collection immediately when source/contracts become
  invalidated, before the debounce. Only the latest revision/document version can
  publish; closing/disposal cancels work and clears owned results. Other providers'
  diagnostics are untouched. Runtime failures are logged, with stale results cleared.

## Playground

- Use the existing singleton compiler and revision-owned state. Check before
  manifest/preview generation. Invalid source clears manifest JSON/copy, preview
  output and generated code, while leaving the source editor usable.
- Pending edits immediately clear the owned Monaco markers and diagnostic list.
  Disposed/obsolete work cannot restore them; recovery reuses the same compiler.
- Each positioned diagnostic produces a Monaco marker with its code/message and
  severity. Convert zero-based line/character to Monaco's one-based coordinates
  only; preserve UTF-16 offsets and exclusive ends, including empty ranges.
- Display codes/messages and human one-based line/column in a keyboard-accessible
  list in every view. Activating a positioned item selects, reveals and focuses its
  exact range. Null-range diagnostics remain readable without a marker or jump.
- Source-derived content is text, never markup. Keep the list usable at 320px and
  larger widths. Operational runtime/preview failures remain visible separately.
- Preserve Focus/Debug/Codegen/Manifest, manifest-only non-execution, clipboard
  behavior, fixed metadata identity and unique executable preview identities.

## Validation and delivery

Tests start with real checker reports, including Unicode before an error, CRLF,
empty/missing input, full/empty/null ranges, no duplicate errors, preserved warnings,
initial invalid source, rapid edits and successful recovery. Stub only initialization,
filesystem/editor boundaries or operational failures. Host/browser tests verify
visible codes, markers, navigation, stale-result clearing and lifecycle behavior.

Build and inspect a self-contained VSIX; run supported editor hosts and mandatory
unit/grammar/highlighter/browser gates. Publish through protected feature → beta →
main integration, verify public packages and the exact-version platform matrix,
then adopt the verified normal version on the website. The public check/JSON guide
uses compiler-validated shared examples and is tested after production deployment.
VSIX validation is included; Marketplace publication is not part of this delivery.

## Implementation evidence

The VSCode adapter uses one bundled analysis/check instance, caches by URI/source
and clears its own collection before debounce. Thirteen units and both 1.82.0 and
1.132.0 host tests verify codes, full Unicode/CRLF spans, recovery, unsaved imported
contracts and isolation from other providers. Package verification extracts the
actual VSIX and loads its runtime outside the workspace.

Playground uses pure range conversion and a DOM/Monaco boundary. Fifteen units and
29 browser scenarios verify checker-owned state, keyboard navigation, immediate
marker/list invalidation, empty ranges, remounts and readable 320/390/768px layouts.
Installed Monaco 0.52.2 types confirm marker code/version and range-selection APIs.
Existing CI runs the unit, packaging, both editor-host and complete browser suites.

Related: [[docs/tooling/static-check]], [[docs/tooling/playground-manifest]], [[features/023-editor-diagnostics/checklist]], [[docs/release/editor-diagnostics-validation]], [[docs/tooling/project-check]].
