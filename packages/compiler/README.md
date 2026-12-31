<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# @getmate/compiler

Compiler runtime package for Mate with WASM API.

Published runtime artifacts are distributed from `dist/`.

## Installation

```bash
bun add @getmate/compiler
```

Snippet composition and the `analyze` API are first available in `0.11.0-beta.1`.
To use that verified beta, install its exact version:

```bash
bun add --exact @getmate/compiler@0.11.0-beta.1
```

Keep directly installed Mate tooling on the same release version.

## Usage

```js
import { Matec } from '@getmate/compiler';

const { compile } = await Matec();
const js = compile('<h1>Hello</h1>', 'hello-world');
```

## API

- `Matec(): Promise<{ compile(source: string, name: string): string, analyze(source: string): Analysis }>`
- `compile` throws `SyntaxError` with a source line and column for invalid syntax
  or unsupported props declarations/writes. The same compiler instance remains
  usable after a diagnostic.
- `analyze` returns schema-versioned source facts and diagnostics without executing
  component JavaScript. It retains useful declarations from incomplete input.
  Ranges are zero-based UTF-16 positions for editor consumers.

```js
const compiler = await Matec();
const analysis = compiler.analyze(source);
console.log(analysis.symbols, analysis.renders, analysis.diagnostics);
```

Analysis schema version 1 includes `symbols`, `references`, `imports`, `renders`,
`components`, `excludedRanges` and `diagnostics`. Facts are local/static; they do
not establish full cross-component types or the planned component API manifest.

## Snippet composition

```mate
let prefix = 'Hello'

{#snippet greeting(name)}
  <p>{prefix}, {name}</p>
{/snippet}

<main>{@render greeting('Mate')}</main>
```

Pass snippets through props on imported Mate components. Nested content becomes
implicit `children`; render it with `{@render children?.()}`. Snippets preserve
their declaring owner's reactive captures and events, support forwarding and
parameterized calls, and work independently of Shadow DOM mode.

See the [snippet contract](https://github.com/getmatedev/mate/blob/v0.11.0-beta.1/vault/docs/language/mate-spec/05-snippets.md) for
readonly parameters, fallback, native `children` preservation and v1 boundaries.

## Public component inputs

Props v1 uses an explicit declaration, separate from internal `let` state:

```mate
let { label, count = 0 } = props()

<p>{label}: {count}</p>
```

Parents pass values through imported component tags, for example
`<Counter label="Clicks" count={count} />`. Inputs retain their JavaScript values
and react to parent updates. An omitted or `undefined` value uses the component's
cached per-instance default. Child code cannot assign to a prop; pass a callback
prop to request changes from the parent.

See the [props v1 contract](https://github.com/getmatedev/mate/blob/v0.11.0-beta.1/vault/docs/language/mate-spec/02-props.md) for
supported forms, reserved host attributes, and explicitly deferred syntax.

## CLI

```bash
matec --help
```

If the package is installed in your project, run it with Bun:

```bash
bunx matec --help
```

Compile a `.mate` file:

```bash
matec src/app.mate
```

Write output to a file:

```bash
matec src/app.mate --output src/app.js
```

- Binary wrapper: `dist/bin/matec.js`
- Bundled native binary: `dist/artifacts/vendor/<target>/matec(.exe)`
- Invalid source exits non-zero with a diagnostic and preserves an existing
  output file.

## WASM Runtime

- Entry: `dist/artifacts/wasm/index.js`
- Loader: `dist/artifacts/wasm/matec-runtime.js`
- Module: `dist/artifacts/wasm/matec.wasm`

Development and verification commands are in [CONTRIBUTING.md](https://github.com/getmatedev/mate/blob/v0.11.0-beta.1/packages/compiler/CONTRIBUTING.md).
