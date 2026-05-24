# @getmate/mate

Mate distribution package with a bootstrap-style installer.

## Installation

```bash
bun add -d @getmate/mate
```

During `install`, the package resolves a platform binary and installs it locally in your project.

## Local vs Global

- Recommended: local install in each project (`devDependencies`) and run via project scripts.
- Optional: global install (`npm i -g @getmate/mate`) for convenience only.
- Local project binaries are stored at `node_modules/@getmate/mate/vendor/<target>/`.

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
mate preview --port 4173

# File commands
mate ./component.mate
mate ./component.mate -o ./component.js
mate ./component.mate --out ./component.js
mate ./component.mate --ast
mate ./component.mate --captures
mate view ./component.mate --open --port 4173
```

### Notes

- `mate preview` serves production build output (equivalent to `vite preview`).
- `mate view` runs per-file preview flow for `.mate` input files.
- Scaffolded projects use `mate.config.mjs` as the Mate config entrypoint.

```js
import { defineConfig } from '@getmate/mate/config';

export default defineConfig({});
```
- `mate <file.mate>` compiles and prints output to `stdout` by default.
- `mate <file.mate> --ast` prints the parsed AST.
- `mate <file.mate> --captures` prints highlight/query captures.

```js
import { version } from '@getmate/mate';
console.log(version);
```

## Supported Targets (v1)

- `darwin-arm64` (Apple Silicon)
- `linux-x64-gnu`
- `win32-x64-msvc`

## Troubleshooting

- If Bun blocks install scripts, trust and reinstall:

```bash
bun pm trust @getmate/mate @getmate/compiler
bun install
```

- Verify installed local binary:

```bash
bunx mate --version
```

- If binary installation fails, reinstall dependencies and check install logs from `@getmate/mate`.
