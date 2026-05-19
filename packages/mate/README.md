# @getmate/mate

Compilador de Mate para transformar archivos `.mate` a JavaScript.

## Instalacion

```bash
bun add @getmate/mate
```

## Uso basico

```js
import { Mate } from '@getmate/mate';

const { compile } = await Mate();

const source = `let count = 0

<button onclick={count++}>Click {count}</button>`;

const output = compile(source, 'counter');
console.log(output);
```

## API

- `Mate()` -> Promise que resuelve un objeto con:
- `compile(source: string, name: string)` -> `string` con el codigo compilado.
