# ComponentGraph v1 — Binding Inspection

Research: [#90](https://github.com/getmatedev/mate/issues/90), related strategy #86.
Implementation: [#184](https://github.com/getmatedev/mate/issues/184).
Execution: [[features/025-component-graph/checklist]].
Status: published in normal 0.17.0, verified on all three native targets and adopted
by website #29/v1.8.0 with all 24 production browser scenarios passing.

## Decision

What: Expose a read-only single-file graph of compiler-known declarations, references,
render sites and imported Mate component uses, with deterministic snapshot identities.

Why: The published 0.16.0 checker and manifests expose useful facts. Tools need
explicit links and source/snapshot fingerprints to inspect those facts consistently.

Where: the shared native compiler source-facts/check layer, CLI and JS/WASM API;
documentation and public package adoption on the website.

## Expected, current, gap, action

- Expected: a versioned graph connects known use sites to declarations and identifies
  the exact source/snapshot to which node IDs belong.
- Current: `graph.rs` exposes a versioned binding projection through Rust, native
  CLI and JS/WASM, reusing scoped symbols and resolved definition ranges from
  `analysis.rs`. Existing analysis and manifest schemas retain their own contracts.
- Gap: cross-file graphs, complete data flow and edits/repair remain separate research.
  The v1 public package/platform and guide delivery is verified.
- Action: project existing source facts after the same validation used by `check()`.
  Keep check/manifest/analyze schemas, grammar and language rules unchanged.
  The internal validation helper returns the validated tree for graph projection,
  so the graph does not need to parse the source twice.
- Evidence: `analysis.rs`, `manifest.rs`, `check.rs`, `model.rs`, `snippets.rs`,
  `packages/compiler/dev/tests/{analysis,check,graph,props,snippets}.rs`, and the props/snippet
  grammar/spec referenced by [[docs/tooling/static-check]].

## Interfaces

- Rust: `graph_mate(source: &str, file: Option<&str>) -> GraphResult`.
- JS/WASM: `(await Matec()).graph(source, file?) -> GraphResult`.
- CLI: `mate file.mate --graph [--json]`, delegated to `matec`.
- Graph mode always emits one JSON report on stdout, including validation/read
  failures, with empty stderr. Exit 0 means existing checks passed and a graph was
  produced; 1 means invalid source; 2 means input/read/transport or CLI usage failure.
  Usage errors stay on stderr without JSON. `--json` requires `--check`, `--graph`, `--repair-plan`,
  or the global `--skills`/`--skill` guidance operations.
- `--graph` conflicts with `--check`, `--repair-plan`, `--manifest`, `--output` and project `--exclude`.
  It also conflicts with global guidance operations. Graph inspection accepts a file,
  not a directory. It never writes generated files.
- Invalid source uses the exact checker diagnostics and produces `graph: null`.
  It does not expose a partially validated graph. Tolerant editor analysis remains
  available through `analyze()`.
- Source/file metadata argument types follow `check()`: strings, optional null/omitted
  filename, explicit empty filename preserved. Wrong JS types throw TypeError;
  source/metadata failures return reports. JSON request transport preserves NUL until
  Rust diagnoses it. The same compiler instance recovers after failures.

## Schema 1

```json
{
  "schemaVersion": 1,
  "kind": "graph",
  "source": { "file": "src/card.mate", "hash": "sha256:<hex>" },
  "ok": true,
  "graph": { "hash": "sha256:<hex>", "nodes": [], "edges": [] },
  "diagnostics": []
}
```

`source.hash` is SHA-256 of the exact UTF-8 source bytes, including whitespace/line
endings. It is available even for invalid source, and null only when no source string
could be read/decoded from the request. Filename metadata is not read or resolved by
the library and does not affect hashes. A simple component without binding facts
can have a valid empty graph; invalid source has no graph at all.

Each node has an opaque `id`, `kind`, `name` and zero-based UTF-16 `range` (exclusive
end). Kind-specific fields are:

| Kind | Fields / meaning |
| --- | --- |
| `declaration` | `declarationKind`, `scope`, `parameters`, `renderable`, `importSource` |
| `reference` | A source use already resolved by source facts |
| `renderCall` | `targetRange`, `optional`, `argumentCount` (null when not known) |
| `componentUse` | `implicitChildren`; range identifies the authored opening/self-closing tag |

Declaration kinds preserve existing facts: `prop`, `variable`, `snippet`, `parameter`,
`local`, `component` and `import`. `variable` covers simple component variables,
without asserting a new type/reactivity classification. `scope` describes their
known lexical scope. Parameters are snippet signature names. `renderable` records
known render usage/snippet identity, not an enforced value type. `importSource` is
the authored static module specifier for bound imports, otherwise null; it does not
resolve the module or claim the imported component's external contract.

Edges have `kind`, `from` and `to`, always referencing node IDs in the same graph:

- `references`: reference use → known declaration.
- `renderTarget`: render call → known local target binding (including a prop or
  parameter; this is not proof of a concrete runtime callee).
- `componentImport`: imported Mate component tag use → its local import binding.

The graph covers compiler-known source facts rather than complete JavaScript data
flow. Callback-local declarations, unresolved/global names, side-effect-only imports,
read/write/effect classification, full DOM structure and cross-file resolution are
outside this first binding projection. Missing links remain unknown; they are not
guessed from spelling. Optional rendering does not assert that execution will occur.

## Determinism and identity

- Nodes sort by source start/end, kind rank and name; IDs are assigned from that
  deterministic order. Edges sort/deduplicate by kind/from/to. Internal Tree-sitter
  IDs, hash-map iteration, runtime names and timestamps never become public IDs.
- Node IDs are opaque and valid only for the chosen file and graph snapshot.
  Consumers must retain the source and graph fingerprints with IDs. Edits or a
  changed compiler projection may change identities; cross-edit/release ID persistence
  is not promised.
- `graph.hash` uses SHA-256 over the domain prefix `mate.component-graph.v1\0`, the
  ASCII source hash, a NUL separator, and the compact ordered `{nodes,edges}` JSON
  emitted by the native projection. It binds the graph to both source and facts.
  Caller-supplied filename metadata is excluded. Treat the snapshot hash as opaque.
- Use the established RustCrypto `sha2` crate for fingerprints. Native/WASM and
  Node standard-library digest tests verify consistency; the compiler owns projection.

## Verification and delivery

Tests start before implementation: node uniqueness, edge integrity, reference scopes,
parameter/loop/callback shadowing, Unicode/CRLF spans, optional renders, imports/aliases,
empty graphs, exact checker diagnostics, NUL/invalid request handling, deterministic
hashes/IDs, source changes, metadata independence and non-execution/preserved files.
Verify native, installed CLI/facade, Node/WASM and browser equality. Existing checks,
manifests, compilation, project checking, editor and preview behavior must remain valid.

Full delivery is authorized: native/WASM/dependent assets, protected beta/main flows,
public package/provenance/platform verification and a compiler-verified public graph
guide with normal package adoption and production checks. Graph patches and repair
commands belong to later research; #90/#86 stay open.

Local results and publication evidence: [[docs/release/component-graph-validation]].

Installed-version, offline guidance for this contract is scoped in
[[docs/tooling/bundled-skills]] and [[features/026-bundled-skills/checklist]].

Related: [[docs/tooling/static-check]], [[docs/tooling/project-check]], [[docs/language/component-manifest]], [[docs/language/mate-spec/known-gaps]], [[features/025-component-graph/checklist]], [[docs/release/component-graph-validation]].
