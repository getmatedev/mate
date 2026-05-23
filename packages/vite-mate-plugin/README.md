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

### Shadow Mode

`matePlugin` accepts an optional `shadow` mode:

```js
export default defineConfig({
  plugins: [matePlugin({ shadow: 'none' })],
});
```

Allowed values:

- `none` (default)
- `open`
- `closed`

Resolution precedence:

1. Component directive `mate:shadow=<mode>`
2. Project plugin option `matePlugin({ shadow: ... })`
3. Internal default `none`

Examples of component directives:

```html
<!-- mate:shadow=open -->
<section>...</section>
```

```html
<!-- mate:shadow=none -->
<section>...</section>
```

Notes:

- Invalid project values fallback to `none`.
- Invalid component directives are ignored.

## What It Does

- Intercepts `.mate` files.
- Runs the `@getmate/mate` compiler.
- Returns JavaScript for Vite to process normally.
