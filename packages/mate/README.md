<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/mate

Mate CLI package for creating, developing, building, previewing, and compiling `.mate` apps.

## Installation

```bash
bun add -d @getmate/mate
```

## Quick Usage

```bash
bunx mate --version
mate create my-app
```

## CLI Commands

```bash
# Version
mate --version
mate version

# Project workflow
mate create my-app
mate dev
mate build
mate preview --port 4173

# File workflow
mate view ./component.mate --open --port 4173
mate ./component.mate
mate ./component.mate --output ./component.js

# Read-only validation
mate ./component.mate --check
mate ./component.mate --check --json

# Directory-wide validation
mate . --check --json
mate src --check --exclude fixtures --exclude generated

# Read-only source relationships
mate ./component.mate --graph --json
```

## Static checks

The native checker validates one source file using existing syntax, props, snippet,
import-shape and shadow rules. It returns the first failure with a stable code and
UTF-16 range. It does not resolve imports, type-check JavaScript or execute source.

Exit codes are 0 for checks passed, 1 for invalid source and 2 for usage/file-read
failure. Human errors go to stderr. `--check --json` returns one schema-1 report on
stdout (including read failures), with `ok` and `diagnostics`; invalid CLI usage is
reported on stderr before checking starts. `--json` requires `--check`, `--graph`, `--repair-plan`,
`--skills` or `--skill`.
Checking cannot be combined with `--graph`, `--repair-plan`, `--manifest`, `--output` or guidance modes, and leaves
input/output files untouched.

The programmatic equivalent is `(await Matec()).check(source, file?)`, using the
`Matec` re-export below. Source failures return reports; wrong argument types throw
`TypeError`. The compiler instance can be reused after failures.

### Check a directory

Pass an existing directory to validate its regular `.mate` files recursively. Files
are checked independently in deterministic path order, continuing after individual
errors. Descendant `.git`, `node_modules`, `dist`, `build` and `.mate` directories,
discovered symlinks and special files are skipped. Other hidden sources are included.

`--exclude` is repeatable and accepts exact paths relative to the selected root,
using `/` separators on all platforms. A directory path excludes its descendants.
Use `mate . --check --exclude src/fixtures`, or `mate src --check --exclude fixtures`.
Glob patterns, absolute paths, parent traversal and excluding the entire root are
errors. For a directory named after a workflow command, qualify it: `mate ./build --check`.

Directory JSON is a separate schema-1 aggregate with `kind: 'project'`,
`source: { directory }`, `ok`, sorted `files` (single-file reports with root-relative
paths) and top-level discovery `diagnostics`. File codes/ranges remain unchanged.
Top-level diagnostics include a root-relative `path` and null source range.

Exit 0 requires at least one checked file and no errors; exit 1 means source errors;
exit 2 takes precedence for read/discovery/exclusion errors. Empty selection reports
`MATE_PROJECT_EMPTY` and exits 2. JSON mode emits one report on stdout, while human
failures and their count summary go to stderr. Usage errors still emit stderr only.

The selection policy is the documented defaults plus explicit exclusions. It does
not evaluate `mate.config.mjs` or `.gitignore`, resolve imports, generate files or
perform cross-component type checking. Directory checking is owned by the native
compiler; the JS/WASM `check()` API continues to validate supplied source strings.
See the [project contract](https://github.com/getmatedev/mate/blob/beta/vault/docs/tooling/project-check.md).

## ComponentGraph inspection

Inspect one file's known declarations and uses:

```bash
mate ./component.mate --graph --json
```

Graph mode always prints one JSON report, even without `--json`. Schema 1 has
`kind: 'graph'`, `source: { file, hash }`, `ok`, nullable `graph`, and `diagnostics`.
The graph contains a snapshot hash, nodes and explicit `references`, `renderTarget`
and `componentImport` edges. Ranges and scopes use zero-based UTF-16 coordinates.
Invalid source returns the same checker diagnostics and no partial graph.

Exit 0 means a graph was produced, 1 means source errors, and 2 means input/read/usage
failure. Reported failures stay on stdout with empty stderr; usage errors emit stderr
only. This operation is single-file and conflicts with `--check`, `--manifest`,
`--output` and `--exclude`. It does not write source or generated files.

The API is `(await Matec()).graph(source, file?)`. Filename metadata is optional and
does not affect hashes. Node IDs are opaque and meaningful only with the chosen file
and graph snapshot: retain the source/graph fingerprints and inspect again after edits.

This graph describes compiler-known local bindings, not complete JavaScript types,
runtime callees, effects or cross-file dependencies. A render target can be a prop
or parameter with an unknown runtime value. Source/imports are never executed, and
inspection performs no edits. See the [graph contract](https://github.com/getmatedev/mate/blob/beta/vault/docs/tooling/component-graph.md).

## Read-only repair plans

```bash
mate src/card.mate --repair-plan --json
```

The compiler explains decision alternatives for the first existing diagnostic:
readonly props, known snippet arity and invalid shadow modes. Schema 1 includes
exact checker diagnostics, source identity, `ok`, `status` and ordered `plans`.
Statuses distinguish `notNeeded`, `requiresDecision`, `unsupported` and `unavailable`.
Plans use typed facts and UTF-16 source ranges; they require decisions about ownership,
argument values or encapsulation and do not write changes.

JSON is the output even without `--json`. Exits remain 0 for valid source, 1 for
source errors and 2 for input/read/usage errors. A generated plan is not a successful
source check. Reported failures use stdout; usage errors use stderr without JSON.
Planning is single-file and cannot combine with other inspection, output, exclusion
or guidance operations.

The API is `(await Matec()).repairPlan(source, file?)`. Invalid source returns a
report; wrong argument types throw `TypeError`. See the [plan contract](https://github.com/getmatedev/mate/blob/beta/vault/docs/tooling/repair-plans.md)
or use `mate --skill diagnostics` for the version-matched decision guidance.

## Offline compiler guidance

Read the guidance bundled with the installed compiler:

```bash
mate --skills
mate --skill language
mate --skill diagnostics --json
mate --skill graph
```

These global flags need no file or network access. The catalog and guides identify
their compiled Mate version; local source builds are explicitly marked as development
builds. `--json` returns schema 1 with `version`, `development` and either a `skills`
catalog or one `skill` with canonical source references and Markdown `content`.

The programmatic equivalents are `(await Matec()).skills()` and `.skill(id)`.
Non-string IDs throw `TypeError`; unknown IDs throw `RangeError`. IDs are exact,
case-sensitive catalog keys, not paths. CLI usage errors exit 2 with stderr only;
success exits 0 with text/Markdown or JSON stdout. Guidance cannot combine with file
input or file-operation flags, and never executes config or writes files.

See the [versioned guidance contract](https://github.com/getmatedev/mate/blob/beta/vault/docs/tooling/bundled-skills.md).

## Component manifests

Compiler-owned component metadata is available from `0.12.0-beta.1`. To pin that
first manifest release, use `bun add -d --exact @getmate/mate@0.12.0-beta.1`.

```bash
mate manifest ./component.mate
mate manifest ./component.mate --output ./component.manifest.json
```

The command delegates to `matec --manifest`. It prints only JSON by default,
or writes the requested file with empty stdout. Invalid source exits non-zero
before changing an existing output; no JavaScript file is implicitly created.

Schema 1 separates public `props()` inputs from private state and local snippets.
It includes shadow mode, static dependencies and template facts with UTF-16 ranges.
Defaults are source expressions with inferred hints; required inputs and emitted
events remain unknown. Component JavaScript and imports are never executed.

The same API is available through `Matec`, re-exported by this package:

```js
import { Matec } from '@getmate/mate';

const compiler = await Matec();
const metadata = compiler.manifest('<p>Hello</p>', 'hello-world', 'src/hello-world.mate');
console.log(metadata.component.tagName);
```

## Config API

```js
import { defineConfig } from '@getmate/mate/config';

export default defineConfig({});
```

## Runtime Support

- darwin-arm64
- linux-x64-gnu
- win32-x64-msvc

The `mate` JS CLI delegates to the native `matec` binary in `vendor/<target>/`.

## Troubleshooting

```bash
bun pm trust @getmate/mate @getmate/compiler
bun install
```
