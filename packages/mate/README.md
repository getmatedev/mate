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
```

## Static checks

The native checker validates one source file using existing syntax, props, snippet,
import-shape and shadow rules. It returns the first failure with a stable code and
UTF-16 range. It does not resolve imports, type-check JavaScript or execute source.

Exit codes are 0 for checks passed, 1 for invalid source and 2 for usage/file-read
failure. Human errors go to stderr. `--check --json` returns one schema-1 report on
stdout (including read failures), with `ok` and `diagnostics`; invalid CLI usage is
reported on stderr before checking starts. `--json` requires `--check`, which cannot
be combined with `--manifest` or `--output`. Checking leaves input and output files untouched.

The programmatic equivalent is `(await Matec()).check(source, file?)`, using the
`Matec` re-export below. Source failures return reports; wrong argument types throw
`TypeError`. The compiler instance can be reused after failures.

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
