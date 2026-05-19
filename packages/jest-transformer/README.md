# @getmate/jest-transformer

Transformer de Jest para testear componentes `.mate` sin precompilar a mano.

## Instalacion

```bash
bun add -d @getmate/jest-transformer
```

## Configuracion en Jest

```js
// jest.config.mjs
export default {
  transform: {
    '^.+\\.mate$': '@getmate/jest-transformer',
  },
  extensionsToTreatAsEsm: ['.mate'],
};
```

## Que hace

- Recibe el source de un `.mate`.
- Compila con `@getmate/mate`.
- Entrega a Jest el JavaScript resultante.
