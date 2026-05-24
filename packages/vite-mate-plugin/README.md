<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/vite-plugin

Vite plugin that compiles `.mate` files during dev and build.

## Installation

```bash
bun add -d @getmate/vite-plugin
```

## Usage

```js
import { defineConfig } from 'vite';
import matePlugin from '@getmate/vite-plugin';

export default defineConfig({
  plugins: [matePlugin()],
});
```

## Options

```js
matePlugin({ shadow: 'none' });
```

Supported `shadow` values:

- `none` (default)
- `open`
- `closed`

## What It Handles

- Transforms `.mate` files to JavaScript
- Integrates with standard Vite build pipeline
