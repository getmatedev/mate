# @getmate/vite-plugin

Plugin de Vite para compilar archivos `.mate` durante el build/dev server.

## Instalacion

```bash
bun add -d @getmate/vite-plugin
```

## Configuracion

```js
// vite.config.js
import { defineConfig } from 'vite';
import matePlugin from '@getmate/vite-plugin';

export default defineConfig({
  plugins: [matePlugin()],
});
```

## Que hace

- Intercepta archivos `.mate`.
- Ejecuta el compilador de `@getmate/mate`.
- Devuelve JavaScript para que Vite lo procese normalmente.
