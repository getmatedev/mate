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

The project option is a default. A component can override it with a top-level
directive before its code or after its root element:

```mate
<!-- mate:shadow=open -->
let count = 0

<button onclick={count++}>Clicks: {count}</button>
```

The last authored directive takes precedence over the project default. Directives
are configuration, not rendered comments. Similar text inside strings or attributes
does not change the mode. Unsupported authored mode values produce a compiler
diagnostic; reported locations remain relative to the original `.mate` file.

See the [shadow configuration contract](../../vault/docs/language/mate-spec/04-shadow-dom.md).

## What It Handles

- Transforms `.mate` files to JavaScript
- Integrates with standard Vite build pipeline
