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

- `Matec()` asynchronously creates a compiler with `compile`, `analyze`, `manifest`
  and `check` methods (`manifest` requires `0.12.0-beta.1` or later).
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

Checking writes no files and conflicts with `--manifest` / `--output`. `--json`
requires `--check`. Exit 0 means checks passed, 1 means invalid source, and 2 means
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

## WASM Runtime

- Entry: `dist/artifacts/wasm/index.js`
- Loader: `dist/artifacts/wasm/matec-runtime.js`
- Module: `dist/artifacts/wasm/matec.wasm`

Development and verification commands are in [CONTRIBUTING.md](https://github.com/getmatedev/mate/blob/v0.11.0/packages/compiler/CONTRIBUTING.md).
