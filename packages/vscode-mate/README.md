<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>

# Mate Language for VSCode

Language support for `.mate` files, including compiler-backed snippet assistance.

## Installation

Install a repository-built VSIX through **Extensions: Install from VSIX**. Build
and packaging instructions are in [CONTRIBUTING.md](https://github.com/getmatedev/mate/blob/main/packages/vscode-mate/CONTRIBUTING.md).

## Snippet support

```mate
let prefix = 'Hello'

{#snippet greeting(name)}
  <p>{prefix}, {name}</p>
{/snippet}

<main>{@render greeting('Mate')}</main>
```

- Highlight snippet declarations, parameters and render invocations.
- Complete visible snippet names at `{@render ...}` and values passed to imported
  Mate component inputs. Known local signatures include argument placeholders.
- Complete declared props on local imported Mate components.
- Navigate from render references and parameters to their declarations, and from
  component inputs to their declarations in imported `.mate` files.
- Hover for snippet signatures and input information.
- Display coded compiler diagnostics while editing. Tolerant analysis keeps useful
  facts from partial input. Known valid local component contracts also enable
  warnings for unknown renderable inputs or unused implicit children.

The extension bundles the compiler's WASM analysis/check runtime. Analysis runs locally
and does not execute component JavaScript. Unavailable imports and dynamically
typed values are not treated as proven contracts; this is not TypeScript or
whole-program type checking.

See the [snippet language contract](https://github.com/getmatedev/mate/blob/main/vault/docs/language/mate-spec/05-snippets.md)
for implicit `children`, lexical ownership, optional rendering and v1 boundaries.

## Problems and source ranges

The Problems panel shows the compiler's stable codes, such as `MATE_PROP_READONLY`,
and highlights the full offending span with UTF-16 coordinates, including Unicode
source. Checking reports the first existing compiler validation failure; it is not
an exhaustive lint or type-check result. Imported-component warnings remain separate.

Diagnostics clear immediately on edits and are replaced only by current results.
Missing syntax can have an empty range. A diagnostic without source coordinates is
anchored at the document start and explicitly labeled **no source location**.

The same compiler report is available from `mate file.mate --check --json` and
`Matec().check(source, file?)`. See the [check contract](https://github.com/getmatedev/mate/blob/main/vault/docs/tooling/static-check.md)
for report fields, stable codes and single-file limits.

## File icons

Choose **Preferences: File Icon Theme → Mate Icons** to enable the included icons.

## Requirements

VSCode 1.82 or newer, whose Extension Host includes Node.js 18.15. The generated
WASM loader targets Node.js 18.3 or newer. Compiler assets are included in the VSIX;
a separate native compiler installation is not required for language assistance.

Marketplace publication remains controlled by the repository's existing opt-in
workflow. See [contributing and publication](https://github.com/getmatedev/mate/blob/main/packages/vscode-mate/CONTRIBUTING.md).
