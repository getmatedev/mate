# @getmate/playground

Playground embebible para editar y previsualizar codigo Mate con Monaco.

> Estado actual: paquete privado del monorepo (`"private": true`).

## Desarrollo local

```bash
bun run --filter @getmate/playground dev
```

## Build

```bash
bun run --filter @getmate/playground build
```

## Uso

```js
import { createPlayground } from '@getmate/playground';

await createPlayground('playground');
```

El string pasado debe ser el `id` de un contenedor existente en el DOM.
