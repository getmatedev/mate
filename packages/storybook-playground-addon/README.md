# @getmate/storybook-playground-addon

Addon de Storybook para alternar una vista Playground en historias de Mate.

## Instalacion

```bash
bun add -d @getmate/storybook-playground-addon
```

## Uso rapido

```ts
// .storybook/preview.ts
import { preview as matePreview } from '@getmate/storybook-playground-addon';

export default {
  decorators: [...(matePreview.decorators ?? [])],
};
```

Este addon agrega un tool de toolbar llamado `Playground` que alterna `args.playground`.

## Requisito

- Necesita el paquete de playground para renderizar la vista interactiva.
