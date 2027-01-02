<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/compiler

Compiler runtime package for Mate with WASM API.

Published runtime artifacts are distributed from `dist/`.

## Installation

```bash
bun add @getmate/compiler
```

Snippet composition and `analyze` were introduced in `0.11.0`; component manifests
are available from `0.12.0-beta.1`. Keep directly installed Mate tooling on the same
release version.

## Usage

```js
import { Matec } from '@getmate/compiler';

const { compile } = await Matec();
const js = compile('<h1>Hello</h1>', 'hello-world');
```

## API

- `Matec()` asynchronously creates a compiler with `compile`, `analyze`, `manifest`,
  `check`, `graph`, `repairPlan`, `skills` and `skill` methods (`manifest` requires `0.12.0-beta.1` or later).
- `compile(source: string, name: string): string`
- `compile` throws `SyntaxError` with a source line and column for invalid syntax
  or unsupported props declarations/writes. The same compiler instance remains
  usable after a diagnostic.
- `analyze(source: string): Analysis` returns schema-versioned source facts and diagnostics without executing
  component JavaScript. It retains useful declarations from incomplete input.
  Ranges are zero-based UTF-16 positions for editor consumers.

```js
const compiler = await Matec();
const analysis = compiler.analyze(source);
console.log(analysis.symbols, analysis.renders, analysis.diagnostics);
```

Analysis schema version 1 includes `symbols`, `references`, `imports`, `renders`,
`components`, `excludedRanges` and `diagnostics`. Facts are local/static; they do
not establish full cross-component types. Use `manifest` for the separate component
contract described below.

## Component manifests

This additive API was introduced in `0.12.0-beta.1`. To pin that first manifest release:

```bash
bun add --exact @getmate/compiler@0.12.0-beta.1
```

`manifest(source: string, name: string, file?: string | null): ComponentManifest`
returns deterministic schema-version-1 metadata without evaluating JavaScript or
following imports:

```js
const compiler = await Matec();
const source = "let { label = 'Hello' } = props()\n<p>{label}</p>";
const metadata = compiler.manifest(source, 'hello-world', 'src/hello-world.mate');
console.log(metadata.component.tagName); // hello-world
console.log(metadata.publicApi.props[0].default.expression); // 'Hello' (source text)
```

The manifest includes `source`, `component`, `publicApi`, private `state`, local
`snippets`, `template`, static `dependencies` and informational `diagnostics`.
All ranges use zero-based UTF-16 positions with exclusive ends.

- Props are readonly, property-only inputs; `publicApi.attributes` is empty.
- `required` and `publicApi.emittedEvents` are `null` (unknown). Handled DOM events
  appear under `template.eventHandlers`; they are not emitted-event declarations.
- Defaults retain their source `expression`, range and conservative `typeHint`.
  A hint describes an initializer, not an enforced input type. Dynamic calls remain
  `unknown`; functions and getters are never executed.
- Renderable props have usage/default evidence or remain unknown; local snippets
  are not automatically public inputs. Imports are listed without reading files.
- `file` is caller-provided metadata, `null` when omitted; it is not resolved.

Invalid syntax/semantics or embedded NUL characters throw `SyntaxError`. Incorrect
argument types throw `TypeError`. The instance remains usable after errors.
Unlike tolerant editor `analyze()`, `manifest()` requires valid source.
See the [schema contract](https://github.com/getmatedev/mate/blob/v0.12.0-beta.1/vault/docs/language/component-manifest.md).

## Static checks

`check(source: string, file?: string | null): CheckResult` runs the current single-file
syntax, component-model and shadow checks without generating JavaScript or executing
source. It returns source failures as structured reports rather than throwing them:

```js
const compiler = await Matec();
const source = 'let { count } = props()\n<button onclick={count++}>Bad</button>';
const result = compiler.check(source, 'src/counter.mate');
console.log(result.ok); // false
console.log(result.diagnostics[0].code); // MATE_PROP_READONLY
```

Schema 1 contains `schemaVersion`, `source: { file }`, `ok` and `diagnostics`.
Each diagnostic contains `code`, `severity`, `message` and `range`. Source ranges
are zero-based UTF-16 positions with exclusive ends; operational/request errors
have a null range. Missing tokens can have empty ranges. Match stable codes rather
than message text. Omitted/null file metadata becomes null; an empty string is preserved.

The first failure is reported in compiler validation order. `ok: true` means these
checks passed; it does not establish JavaScript types, runtime correctness or
cross-file contracts. Imports are not resolved. Unknown manifest facts do not become
check errors. Invalid argument types throw `TypeError`; the instance remains usable
after check failures. Embedded NUL reaches Rust through JSON transport and is reported
without truncating the source. See the [check contract and code catalog](https://github.com/getmatedev/mate/blob/beta/vault/docs/tooling/static-check.md).

## ComponentGraph snapshots

`graph(source: string, file?: string | null): GraphResult` inspects known binding
relationships after the existing source checks pass:

```js
const compiler = await Matec();
const result = compiler.graph('let count = 0\n<p>{count}</p>', 'src/counter.mate');
console.log(result.source.hash);
if (result.ok) console.log(result.graph.nodes, result.graph.edges);
else console.log(result.diagnostics);
```

Schema 1 has `kind: 'graph'`, `source: { file, hash }`, `ok`, `graph` and `diagnostics`.
A valid graph has its own `hash`, `nodes` and `edges`. Nodes describe declarations,
resolved references, render calls and imported Mate component uses. Edges are
`references`, `renderTarget` and `componentImport`, linking a use site to a known
declaration. Ranges/scopes are zero-based UTF-16 with exclusive ends.

The source fingerprint uses the exact UTF-8 bytes. The graph fingerprint also binds
the ordered facts to that source. Both use `sha256:`-prefixed digests. Node IDs are
opaque and scoped to the chosen file/snapshot: retain both hashes with IDs, and
inspect again after source or compiler changes. Filename metadata does not affect hashes.

Invalid source returns the exact checker diagnostics with `graph: null`; it does
not throw a source SyntaxError or expose partial graph facts. Input/read failures
without a decoded source have a null source hash. Wrong JS argument types throw
TypeError. The instance remains usable after failures, including NUL input.

This is a conservative binding projection. Optional calls do not prove execution,
and a render-target edge to a prop/parameter does not identify a concrete runtime
callee. Generic `variable` declarations do not assert a new type/reactivity contract.
Side-effect-only imports, unresolved names, full DOM/data-flow/effect analysis and
cross-file resolution are outside this projection. Source and imports are never
executed. See the [graph schema and identity contract](https://github.com/getmatedev/mate/blob/beta/vault/docs/tooling/component-graph.md).

## Read-only repair decisions

`repairPlan(source: string, file?: string | null)` preserves the first checker
diagnostic and explains supported decisions using validator-owned facts:

```js
const compiler = await Matec();
const source = 'let { value } = props()\n<button onclick={value++}>{value}</button>';
const report = compiler.repairPlan(source, 'src/card.mate');
console.log(report.status, report.plans);
```

Schema 1 has `source: { file, hash }`, checker-validity `ok`, `status`, exact
`diagnostics` and `plans`. Status is `notNeeded`, `requiresDecision`, `unsupported`
or `unavailable`. Supported plans cover readonly props, known snippet arity and
invalid shadow modes; each has a stable rule ID, UTF-16 range, typed facts and
ordered alternatives with explicit decisions. Source hashes identify exact UTF-8
bytes. A plan does not make invalid source pass checking.

Plans contain no executable edits, guessed callback names or invented argument
values. Source/imports/config are never executed and files are not modified.
Unsupported diagnostics remain visible with an empty plan list. Wrong JS argument
types throw `TypeError`; source/input failures return reports and the instance recovers.

```bash
matec src/card.mate --repair-plan --json
```

Plan mode always emits JSON, including without `--json`. Exit 0 means source checks
passed, 1 means source errors whether or not a plan exists, and 2 means input/read/usage
failure. Reported failures use stdout with empty stderr; CLI usage errors use stderr
without JSON. File-only planning conflicts with other inspection/output/exclusion
and global guidance modes. See the [repair-plan contract](https://github.com/getmatedev/mate/blob/beta/vault/docs/tooling/repair-plans.md)
or read `matec --skill diagnostics` for the bundled guidance.

## Offline version-matched guidance

The compiler bundles `language`, `diagnostics` and `graph` guides. Read them without
a source file, network connection or repository documentation checkout:

```bash
matec --skills
matec --skills --json
matec --skill language
matec --skill diagnostics --json
matec --skill graph
```

The default output is catalog text or Markdown with the compiled Mate version.
JSON schema 1 includes `version` and `development`; local source builds are explicitly
marked as development builds, while published packages report their exact release.
The catalog has `skills: [{ id, title, description }]`. A guide has
`skill: { id, title, description, sources, content }`, where sources identify the
canonical repository sections embedded in that build.

```js
const compiler = await Matec();
console.log(compiler.skills());
console.log(compiler.skill('language').skill.content);
```

Native and JS/WASM reports match. Wrong JS ID types throw `TypeError`; unknown,
case-mismatched or path-shaped IDs throw `RangeError`. The instance remains usable.
CLI success exits 0 with stdout only; invalid IDs/options exit 2 with stderr and no
JSON. Guidance flags cannot combine with file input, check/graph/manifest/output or
exclusions. They do not execute source/config, install anything or write files.

See the [bundled-guidance contract](https://github.com/getmatedev/mate/blob/beta/vault/docs/tooling/bundled-skills.md).

## Snippet composition

```mate
let prefix = 'Hello'

{#snippet greeting(name)}
  <p>{prefix}, {name}</p>
{/snippet}

<main>{@render greeting('Mate')}</main>
```

Pass snippets through props on imported Mate components. Nested content becomes
implicit `children`; render it with `{@render children?.()}`. Snippets preserve
their declaring owner's reactive captures and events, support forwarding and
parameterized calls, and work independently of Shadow DOM mode.

See the [snippet contract](https://github.com/getmatedev/mate/blob/v0.11.0/vault/docs/language/mate-spec/05-snippets.md) for
readonly parameters, fallback, native `children` preservation and v1 boundaries.

## Public component inputs

Props v1 uses an explicit declaration, separate from internal `let` state:

```mate
let { label, count = 0 } = props()

<p>{label}: {count}</p>
```

Parents pass values through imported component tags, for example
`<Counter label="Clicks" count={count} />`. Inputs retain their JavaScript values
and react to parent updates. An omitted or `undefined` value uses the component's
cached per-instance default. Child code cannot assign to a prop; pass a callback
prop to request changes from the parent.

See the [props v1 contract](https://github.com/getmatedev/mate/blob/v0.11.0/vault/docs/language/mate-spec/02-props.md) for
supported forms, reserved host attributes, and explicitly deferred syntax.

## CLI

```bash
matec --help
```

If the package is installed in your project, run it with Bun:

```bash
bunx matec --help
```

Compile a `.mate` file:

```bash
matec src/app.mate
```

Write output to a file:

```bash
matec src/app.mate --output src/app.js
```

Extract a component manifest (requires `0.12.0-beta.1` or later):

```bash
matec src/app.mate --manifest
matec src/app.mate --manifest --output app.manifest.json
```

Manifest mode writes only JSON to stdout, or to the specified output file with
empty stdout. It does not implicitly create JavaScript. `source.name` uses the
same normalized file stem as compilation; `source.file` retains the input argument.

- Binary wrapper: `dist/bin/matec.js`
- Bundled native binary: `dist/artifacts/vendor/<target>/matec(.exe)`
- Invalid source exits non-zero with a diagnostic and preserves an existing
  output file.

Check one file, with human output or a machine-readable report:

```bash
matec src/app.mate --check
matec src/app.mate --check --json
```

Checking writes no files and conflicts with `--manifest` / `--output` / `--graph` / `--repair-plan` and guidance modes.
`--json` requires `--check`, `--graph`, `--repair-plan`, `--skills` or `--skill`. Exit 0 means checks passed, 1 means invalid source, and 2 means
usage or file-read failure. Human success goes to stdout and diagnostics to stderr.
JSON mode puts one report on stdout, including file-read failures, with empty stderr.
Invalid command-line usage is reported by the argument parser on stderr before
checking starts. Human check coordinates are one-based UTF-16; JSON ranges are zero-based.

### Directory checks

The native CLI can check every selected `.mate` file under a directory:

```bash
matec . --check
matec src --check --json
matec . --check --json --exclude tests/fixtures --exclude src/generated
```

Discovery is recursive and deterministic. Descendant directories named `.git`,
`node_modules`, `dist`, `build` and `.mate` are excluded at any depth. Discovered
symlinks and special files are skipped. Other hidden source files are included.
Repeat `--exclude` for exact root-relative files/directories, using `/` separators
on every platform. Directory exclusions include descendants; `test` does not match
`testing`. Absolute paths, parent traversal, root-wide exclusions and glob patterns
are rejected. The explicitly selected root is traversed even if named `dist`.

Directory JSON has `schemaVersion: 1`, `kind: 'project'`, `source: { directory }`,
`ok`, `files` and `diagnostics`. Every `files` entry is an unchanged single-file
CheckResult with a root-relative filename and its original UTF-16 ranges. Entries
are sorted by `/`-separated path. Top-level diagnostics identify discovery/selection
problems through `path`, `code`, `severity`, `message` and `range: null`.

Checking continues after file failures. Exit 2 takes precedence for read/discovery
errors; an empty selection is `MATE_PROJECT_EMPTY`, also exit 2. Exit 1 means source
errors only; exit 0 means at least one file passed and no errors occurred. JSON
reports stay on stdout and human failures on stderr, including the count summary.

Selection is independent of `.gitignore` and executable project configuration.
Files are checked independently, without resolving imports or establishing cross-file
contracts. Directory discovery is native-only: JS/WASM `check()` still accepts a
source string. See the [project schema and codes](https://github.com/getmatedev/mate/blob/beta/vault/docs/tooling/project-check.md).

### Graph inspection

```bash
matec src/counter.mate --graph --json
```

Graph mode always emits one JSON report to stdout, including failures; `--json` is
optional. Exit codes are 0 for a checked graph, 1 for invalid source and 2 for
input/read/usage errors. Reported failures leave stderr empty; CLI usage errors
use stderr without JSON. Graph inspection accepts one file and conflicts with
`--check`, `--repair-plan`, `--manifest`, `--output`, project `--exclude` and guidance modes. It never writes files.

## WASM Runtime

- Entry: `dist/artifacts/wasm/index.js`
- Loader: `dist/artifacts/wasm/matec-runtime.js`
- Module: `dist/artifacts/wasm/matec.wasm`

Development and verification commands are in [CONTRIBUTING.md](https://github.com/getmatedev/mate/blob/v0.11.0/packages/compiler/CONTRIBUTING.md).
