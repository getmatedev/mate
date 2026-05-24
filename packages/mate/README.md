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
mate ./component.mate --out ./component.js
mate ./component.mate --ast
mate ./component.mate --captures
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
