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
```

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
