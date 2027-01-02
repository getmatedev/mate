# Project Checking v1

Research: [#90](https://github.com/getmatedev/mate/issues/90), related project work #72.
Implementation: [#179](https://github.com/getmatedev/mate/issues/179).
Execution: [[features/024-project-check/checklist]].
Status: published in normal 0.16.0 after 0.16.0-beta.1. Public native/facade/platform
and deployed-guide evidence is in [[docs/release/project-check-validation]].

## Decision

What: Extend `mate <input> --check [--json]` to accept a directory, discovering
regular `.mate` files and aggregating the existing independent source checks.

Why: The published 0.15.0 checker/editor contract covers one source. CI needs a
deterministic whole-directory result that continues after individual failures.

Where: a native compiler filesystem boundary, `main.rs`, shared CheckResult and the
existing Node CLI delegation. Browser/JS `Matec().check(source, file?)` remains the
single-source API; native Rust exposes `check_project(directory, exclusions)`.

## Expected, current, gap, action

- Expected: directories produce one stable aggregate report and a meaningful exit
  status while preserving every checked file's existing diagnostics and ranges.
- Current: `main.rs` reads one file directly. Directory input is `MATE_IO_READ`;
  `cli-router.js` already delegates arbitrary input paths and compiler flags.
- Gap: no directory discovery, exclusions, aggregate result or empty-project policy.
- Action: add native discovery/orchestration, reusing `check_mate` unchanged. Keep
  filesystem access at the edge and path selection/normalization testable as pure units.
- Evidence: `packages/compiler/dev/src/{main,lib}.rs`, `strategies/lit_strategy/check.rs`,
  `packages/compiler/dev/tests/check.rs`, `packages/mate/bin/{cli-router,runtime-delegate}.js`,
  grammar and props/snippet fixtures referenced by [[docs/tooling/static-check]].

## Selection contract

- An existing directory switches `--check` to project mode. An ordinary file keeps
  the existing report/exit/output contract. Missing input without project-only flags
  retains the file-read error; `--exclude` requires an existing directory input.
  Qualify directories named after workflow commands (for example `./build`) so the
  Node CLI delegates the path instead of invoking the `build` workflow.
- Recursively discover regular files with the exact `.mate` extension. Include
  hidden source files/directories except the exclusions below. Check each discovered
  file independently; record successes as well as failures and continue after errors.
- Skip descendant directories named `.git`, `node_modules`, `dist`, `build`, `.mate`
  at any depth. An explicitly selected root is traversed even if it has one of those
  names. Entries discovered as symlinks or special files are skipped; nested symlinks
  are never intentionally followed. The explicit root may be a directory symlink.
- `--exclude <path>` is repeatable and adds exact root-relative file/directory paths.
  Directory exclusions include descendants, with component boundaries (`test` does
  not exclude `testing`). Normalize repeated `/`, `.` components and trailing `/`;
  sort/deduplicate exclusions. Use `/` separators on every platform.
- Reject empty/root-wide, absolute, parent-traversing, NUL, backslash, drive/colon or
  glob-shaped exclusions before walking. These are paths, not glob patterns. File
  input with `--exclude`, or `--exclude` without `--check`, is a CLI usage error.
- Selection uses these defaults and explicit paths; it does not load `.gitignore`,
  execute `mate.config.mjs`, resolve imports or follow a component dependency graph.
- Report file paths relative to the selected root, with `/` separators and original
  Unicode names. Sort files lexicographically by that path. Sort discovery diagnostics
  by path/code/message. An unchanged tree produces deterministic reports; filesystem
  changes during a check may produce read/discovery failures rather than an atomic snapshot.
- Unrepresentable non-UTF-8 entry paths produce a project diagnostic, not a lossy
  filename collision. Ordinary file-content UTF-8 failures use `MATE_IO_READ`.
- Zero selected files is `MATE_PROJECT_EMPTY` (exit 2), preventing a false-green CI
  run. Do not add this diagnostic when an existing discovery failure explains the absence.

## Project report schema 1

```json
{
  "schemaVersion": 1,
  "kind": "project",
  "source": { "directory": "." },
  "ok": true,
  "files": [
    {
      "schemaVersion": 1,
      "source": { "file": "src/app.mate" },
      "ok": true,
      "diagnostics": []
    }
  ],
  "diagnostics": []
}
```

`source.directory` preserves the supplied root string; each `files` item is the
unchanged CheckResult schema with root-relative filename metadata. `kind: project`
distinguishes the aggregate; single-file JSON gains no new fields.

Top-level diagnostics describe selection/discovery, with `path` (root-relative, `.`
for the root), `code`, `severity: error`, `message`, and `range: null`:

| Code | Boundary |
| --- | --- |
| `MATE_PROJECT_ROOT` | Native project API root cannot be accessed or is not a directory |
| `MATE_PROJECT_READ` | Directory enumeration or entry metadata failed |
| `MATE_PROJECT_PATH` | An entry path cannot be represented as UTF-8 |
| `MATE_PROJECT_EXCLUDE` | Invalid exclusion path |
| `MATE_PROJECT_EMPTY` | No selected `.mate` files and no other discovery failure |

File diagnostics retain compiler-owned codes/messages and zero-based UTF-16,
exclusive-end ranges. Each file reports its first existing validation failure.
Project checking does not add language/type rules or cross-file contract checks.

## Output and exit status

- Exit 0: at least one file checked, all passed, no discovery errors.
- Exit 1: source validation failure(s), with no operational/discovery errors.
- Exit 2: any read/UTF-8/discovery/exclusion/empty-project error; this takes precedence
  over source failures. CLI usage errors also exit 2 before checking.
- JSON mode writes one aggregate to stdout with empty stderr for reported errors.
  Usage errors retain Clap stderr/usage and emit no JSON.
- Human mode prints located file/project diagnostics and a count summary to stderr
  on failure, or one success summary to stdout. Continue checking remaining files.
- Checking never writes generated files, invokes build tooling or executes source/config.
  Existing `--manifest`/`--output` conflicts and single-file behavior remain intact.

## Verification and delivery

Tests precede implementation: recursive mixed-validity trees, creation-order
independence, Unicode/CRLF ranges, exclusion normalization/boundaries/defaults,
empty trees, UTF-8/read failures, symlinks, non-UTF-8 paths and preserved files.
Use native CLI/facade and actual WASM per-file reports for parity. Verify selection
and status across all three public native targets. Existing editor/browser consumers
must retain their single-file behavior.

Full delivery is approved: native/WASM/dependent assets, mandatory gates, protected
beta/main PRs, npm/public-package/platform verification and website guide/adoption
with production checks. Research #90/#72/#86 stays open for broader work.

The shared public project probe runs unconditionally in compiler runtime API tests.
Published platform verification enables the Tests workflow's `project_check` input
alongside its exact `public_version`; historical 0.9.0 baseline runs leave it off.
Evidence: [[docs/release/project-check-validation]].

Related: [[docs/tooling/static-check]], [[docs/tooling/editor-diagnostics]], [[docs/language/mate-spec/known-gaps]], [[features/024-project-check/checklist]], [[docs/release/project-check-validation]].

Single-file graph inspection is tracked separately in [[docs/tooling/component-graph]];
directory checking continues to aggregate only the established source-check reports.
