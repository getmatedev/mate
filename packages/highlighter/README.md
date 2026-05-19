# @getmate/highlighter

Highlighter semantico para Mate basado en Tree-sitter.

## Instalacion

```bash
bun add @getmate/highlighter
```

## Entrypoints

- `@getmate/highlighter` -> API Node.
- `@getmate/highlighter/browser` -> capturas en browser.
- `@getmate/highlighter/monaco-browser` -> integracion con Monaco.
- `@getmate/highlighter/theme` -> CSS del tema.

## Uso en browser

```js
import { getCaptures } from '@getmate/highlighter/browser';

const captures = await getCaptures(code);
```

## Uso con Monaco

```js
import { highlightInMonaco } from '@getmate/highlighter/monaco-browser';

await highlightInMonaco(monaco, editor);
```

## Scripts utiles del paquete

- `bun run mate:test` para compilar un fixture local.
- `bun run mate:capture:verify` para validar capturas node vs browser.
