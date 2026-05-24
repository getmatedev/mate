<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/jest-transformer

Jest transformer for testing `.mate` components without manual precompilation.

## Installation

```bash
bun add -d @getmate/jest-transformer
```

## Jest Config

```js
// jest.config.mjs
export default {
  transform: {
    '^.+\\.mate$': '@getmate/jest-transformer',
  },
  extensionsToTreatAsEsm: ['.mate'],
};
```

## Behavior

- Compiles `.mate` input through Mate compiler
- Returns JavaScript output for Jest execution
