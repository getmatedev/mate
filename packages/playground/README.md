<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/playground

Embeddable Mate playground with Monaco editor integration.

## Installation

```bash
bun add @getmate/playground
```

## Usage

```js
import { createPlayground } from '@getmate/playground';

await createPlayground('playground');
```

The first argument is the `id` of an existing DOM container. The playground runs
in an iframe and loads Monaco asynchronously. Keep directly installed Mate packages
on the same release version.

## Manifest inspector

Start directly in the metadata view with a source string:

```js
const source = "let { label = 'Hello', count = 0 } = props()\n<p>{label}: {count}</p>";
await createPlayground('playground', source, { view: 'manifest' });
```

The inspector uses the compiler's schema-1 manifest and shows public props, private
state, local snippets, static dependencies, template facts and diagnostics. Copy
JSON exports the exact compiler metadata. Clipboard access requires browser support
and permission; when unavailable, the JSON is selected for manual copying.

Edits immediately invalidate the previous metadata and disable copying. Valid source
refreshes the inspector; invalid source clears it and displays the diagnostic.
Initially invalid code remains editable, and fixing it restores the inspector.

Defaults are source expressions, not evaluated values. Initializer type hints and
renderable usage are inferred; requiredness and emitted-event contracts remain
unknown. Imports are listed without resolving them.

Manifest view does not mount or execute generated component code. Focus, Debug and
Codegen run live previews; switching away from a preview does not undo earlier side
effects. Start with `{ view: 'manifest' }` to inspect without running a preview first.

## Source diagnostics

Every view checks the current source before generating metadata or preview code.
Compiler errors show stable codes (for example `MATE_PROP_READONLY`), full editor
markers and one-based line/column locations. Click a diagnostic, or focus it and
press Enter, to select and reveal the offending span in the source editor.

Positions use UTF-16, matching Monaco and the compiler's `check()` report. Missing
syntax can have an empty range. Diagnostics without a source location remain
readable without a marker or navigation action. Edits immediately clear previous
diagnostics; only results for the current source can appear. Initially invalid
source remains editable and fixing it restores metadata and previews.

Checking reports the first existing compiler validation error. It does not resolve
imports, execute defaults, check JavaScript types or establish unknown component
contracts. Runtime/preview failures are displayed separately from compiler errors.

## API

`createPlayground(containerId, source?, options?)`

- `containerId`: ID of an existing DOM element.
- `source`: optional initial Mate source; omitted/empty uses the default example.
- `options.view`: `focus` (default), `debug`, `codegen`, or `manifest`. Unknown values
  fall back to Focus. Existing one- and two-argument calls remain supported.

Views can also be switched with keyboard-accessible toolbar buttons. Narrow screens
use a stacked editor/inspector layout. Calling `createPlayground` again on the same
container disposes its previous editor models and pending compilation results.

The browser loads the pinned Monaco 0.52.2 assets from jsDelivr; live previews import
Lit from esm.sh. See [CONTRIBUTING.md](./CONTRIBUTING.md) for source and test commands.
