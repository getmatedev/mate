# @getmate/mate

Mate distribution package with a bootstrap-style installer.

## Installation

```bash
bun add -d @getmate/mate
```

During `install`, the package downloads the precompiled artifact for your platform.

## Usage

```bash
npx mate --version
```

## CLI Commands

```bash
# Version
mate version
mate --version
mate -V

# Project commands
mate create my-app
mate dev
mate build

# File commands
mate run ./component.mate
mate run ./component.mate --out ./component.js
mate run ./component.mate --watch
mate compile ./component.mate
mate compile ./component.mate --out ./component.js
mate grammar ./component.mate
mate grammar ./component.mate --format json
mate captures ./component.mate
mate captures ./component.mate --json
mate preview ./component.mate --open --port 4173
```

### Notes

- Mate files (`.mate`) are compiled by Mate compiler integration, not by `tsc`.
- `mate run`/`mate compile` print compiled JavaScript to `stdout` by default and write files only when `--out` is used.
- `mate grammar` prints the parsed Tree-sitter AST for a Mate file.
- `mate captures` prints syntax highlight captures from the Mate Tree-sitter queries.

```js
import { version } from '@getmate/mate';
console.log(version);
```

## Supported Targets (v1)

- `darwin-arm64` (Apple Silicon)
- `linux-x64-gnu`
- `win32-x64-msvc`
