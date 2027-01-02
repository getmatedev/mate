# Repair Plans v1

Research: [#90](https://github.com/getmatedev/mate/issues/90), phase 4.
Implementation: [#194](https://github.com/getmatedev/mate/issues/194).
Execution: [[features/027-repair-plans/checklist]].
Status: published in normal 0.19.0, verified on all three native targets and adopted
by website #31/v1.10.0 with all 32 production browser scenarios passing.

## Decision

What: Expose read-only, structured decision plans for the first existing source
diagnostic, initially covering readonly props, known snippet arity and invalid
Shadow DOM modes.

Why: Agents can already inspect diagnostics, graphs and version-matched guidance.
They need concrete alternatives with compiler-owned facts and explicit decisions,
without treating a suggested action as proof that invalid source has been repaired.

Where: typed internal validator context, shared check pipeline, native/CLI/JS/WASM,
the bundled diagnostics guide, public tests and website documentation.

## Expected, current, gap, action

- Expected: the same source yields deterministic plans and exact checker diagnostics,
  with source identity, precise ranges and explicit unsupported/operational states.
- Baseline: 0.18.0 provides check/graph/guidance. `ValidationDiagnostic` stores code,
  message and byte span, but no typed repair facts. Invalid source has `graph: null`.
- Current: the three validators retain typed context and native/CLI/JS/WASM plans
  project deterministic decisions while preserving checker output and first-error order.
- Gap: resolved for the three read-only decision families. Applying checked patches
  remains a separately scoped phase-5 capability.
- Action: retain owned facts at the three validators' error sites. Reuse validation
  order and source mapping; generate plans from typed context, never parsed messages.
  Check/compile/manifest/analyze/graph outputs and language rules remain compatible.
- Evidence: `diagnostics.rs`, `check.rs`, `model.rs::validate_readonly`,
  `snippets.rs::validate_tree`, `strategy.rs::resolve_shadow_mode`, existing native
  props/snippet/shadow tests and [[docs/tooling/static-check]].

## Repair plan schema 1

```json
{
  "schemaVersion": 1,
  "source": { "file": "src/card.mate", "hash": "sha256:<hex>" },
  "ok": true,
  "status": "notNeeded",
  "diagnostics": [],
  "plans": []
}
```

This illustrates a valid-source result. An invalid-source result retains the first
checker diagnostic, and a supported diagnostic has one populated plan.

- `ok` means existing source checks passed. A plan never changes that result.
- `notNeeded`: valid source, no diagnostics or plans.
- `requiresDecision`: the first diagnostic has a supported typed context and plan.
- `unsupported`: a source diagnostic exists but v1 has no plan for it.
- `unavailable`: input/read/request failure prevents planning; preserve its diagnostic.
- `source.hash` fingerprints exact UTF-8 source bytes, including CRLF/whitespace,
  independently of filename metadata. It matches graph source identity, even for
  invalid source. It is null only when no source string could be decoded/read.
- Ranges are the checker's zero-based UTF-16 coordinates, with exclusive ends.
  Plans use source hash/ranges, not graph node IDs or a fabricated invalid-source graph.

Each plan has `id`, `diagnosticCode`, `range`, `summary`, `requiresDecision: true`,
typed `facts` and ordered `alternatives`. Each alternative has `id`, `label`,
`explanation` and a `decisions` list. There are no executable patches or edits.
IDs are versioned rule identifiers; identify an occurrence with its source hash
and range, and inspect again after edits or compiler changes.

## Supported decisions

| Diagnostic | Plan ID | Facts | Alternatives |
| --- | --- | --- | --- |
| `MATE_PROP_READONLY` | `readonly-prop-write` | `kind: readonlyProp`, binding `name` identified by the existing scoped write validator | `request-owner-update`, `use-local-state` |
| `MATE_RENDER_ARITY` | `snippet-arity-mismatch` | `kind: renderArity`, `name`, `expectedCount`, `actualCount`, `parameters`, UTF-16 `declarationRange` | `align-render-arguments`, `review-snippet-contract` |
| `MATE_SHADOW_MODE` | `invalid-shadow-mode` | `kind: shadowMode`, normalized invalid `actual`, `allowed: [none, open, closed]` | `choose-shadow-none`, `choose-shadow-open`, `choose-shadow-closed` |

Readonly-prop plans ask who owns the state and which callback contract is intended;
they do not invent callback names or silently change public inputs. Arity plans
report exact known counts/signatures but require the caller to choose argument
values or deliberately change the snippet contract and review callers. Extra
argument expressions may have effects. Shadow choices explain the three runtime
behaviors without selecting a default for an invalid authored directive.

Other codes, parser failures and source NUL retain their diagnostics with no guessed
plan. Spread/dynamic calls that the existing checker accepts remain accepted; v1
does not add validation. First-error ordering remains the checker's ordering, not
an exhaustive repair list. Correct one issue and check again.

## Interfaces and operational behavior

- Rust: `repair_plan_mate(source: &str, file: Option<&str>) -> RepairPlanResult`.
- JS/WASM: `(await Matec()).repairPlan(source, file?) -> RepairPlanResult`.
- CLI: `mate file.mate --repair-plan [--json]`, delegated to native `matec`.
- Native plan mode always emits one JSON report on stdout; `--json` is optional.
  Reported failures keep stderr empty. Usage errors emit stderr without JSON.
- Exit 0: source passes existing checks. Exit 1: source errors, whether a plan is
  available or unsupported. Exit 2: usage/input/read/request failure.
- File-only inspection conflicts with check/graph/manifest/output/exclude and global
  skills operations. Directories are read failures, not implicit project planning.
- Wrong JS argument types throw TypeError. Invalid source/metadata return reports;
  JSON transport preserves embedded NUL, and the compiler remains usable afterward.
- Source, imports, getters, defaults and config are never executed. Source/output
  files are not modified. Choosing/applying an alternative remains a separate action.

## Verification and delivery

Tests precede implementation: exact check-report parity/ordering, all supported
facts/alternatives, scoped shadowing, member writes, known/unknown/spread arity,
normalized shadow values, valid/unsupported/unavailable states, Unicode/CRLF/NUL,
determinism, source identity and preserved files. Known manually corrected examples
must pass checks; runtime semantics remain the existing regression suites' responsibility.

Required delivery: native/WASM/assets, unit/CLI/browser/editor/VSIX/package gates,
protected beta/main publication, isolated public consumers/signatures/provenance,
exact-version platform probes and public guide/adoption with production verification.
Update bundled diagnostics from this canonical contract. Keep #90 open; checked
patch application belongs to phase 5 and is not part of this read-only interface.

Related: [[docs/tooling/static-check]], [[docs/tooling/component-graph]], [[docs/tooling/bundled-skills]], [[features/027-repair-plans/checklist]].

Validation evidence: [[docs/release/repair-plans-validation]].
