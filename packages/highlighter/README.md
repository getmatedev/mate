<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/highlighter

Semantic syntax highlighter for Mate powered by Tree-sitter.

## Installation

```bash
bun add @getmate/highlighter
```

## Exports

- `@getmate/highlighter` (Node runtime)
- `@getmate/highlighter/browser`
- `@getmate/highlighter/monaco`
- `@getmate/highlighter/monaco-browser`
- `@getmate/highlighter/theme`

## Browser Example

```js
import { getCaptures } from '@getmate/highlighter/browser';

const captures = await getCaptures(source);
```

## Monaco Example

```js
import { highlightInMonaco } from '@getmate/highlighter/monaco-browser';

await highlightInMonaco(monaco, editor);
```
