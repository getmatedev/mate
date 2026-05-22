# @getmate/vite-plugin

Vite plugin for compiling `.mate` files during development and build.

## Installation

```bash
bun add -d @getmate/vite-plugin
```

## Configuration

```js
// vite.config.js
import { defineConfig } from 'vite';
import matePlugin from '@getmate/vite-plugin';

export default defineConfig({
  plugins: [matePlugin()],
});
```

## What It Does

- Intercepts `.mate` files.
- Runs the `@getmate/mate` compiler.
- Returns JavaScript for Vite to process normally.
