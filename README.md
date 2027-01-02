# Mate

Mate is an experimental language for building reusable Web Components.

This monorepo contains:
- a Rust compiler (`@getmate/mate` runtime output)
- a Tree-sitter grammar (`@getmate/tree-sitter-mate`)
- tooling packages (Vite plugin, Jest transformer, highlighter)
- a playground and Storybook-based tests

## Try Mate

Use Bun 1.3.13 or newer and Node.js 22 (the development baseline is in `.nvmrc`).
The verified package set is `0.19.0` on the latest channel. The public API continues
to evolve during 0.x development.

```bash
bunx --package @getmate/mate@0.19.0 mate create my-app
cd my-app
bun add -d --exact @getmate/mate@0.19.0
bun pm trust @getmate/mate @getmate/compiler
bun run dev
```

To generate production output and serve its preview:

```bash
bun run build
bun run preview
```

The native release targets are macOS ARM64, Linux x64 GNU, and Windows x64 MSVC.
Package installation and required native downloads must complete before using
the compiler. The source toolchains below are for compiler contributors.

Release compatibility and verification evidence are tracked in
[the latest-publication rollout](https://github.com/getmatedev/mate/issues/129).
See [known language gaps](vault/docs/language/mate-spec/known-gaps.md) and
[release validation guidance](docs/public-alpha-testing.md) when reporting results.

### Snippet composition

The verified `0.11.0` release includes parameterized `{#snippet name(parameters)}` fragments,
`{@render name(arguments)}`, renderable props and implicit `children` for Mate-to-Mate
composition, along with the compiler source-analysis API. Use the quick start above
and follow the [snippet composition guide](https://getmate.dev/docs/snippets),
including its editable playground example.

See the [snippet contract](vault/docs/language/mate-spec/05-snippets.md),
[public release verification](vault/docs/release/snippets-beta-validation.md) and
[extension documentation](packages/vscode-mate/README.md).

### Component manifests

The verified `0.12.0` release adds compiler-owned component metadata through the
CLI and `Matec().manifest(source, name, file?)`:

```bash
bunx mate manifest src/app.mate
bunx mate manifest src/app.mate --output app.manifest.json
```

Schema 1 separates public props from private state and local snippets, with source
defaults, conservative hints and explicit unknowns. It does not execute component
JavaScript or follow imports. See the [manifest contract](vault/docs/language/component-manifest.md)
and [public release verification](vault/docs/release/component-manifest-validation.md).

Mate `0.13.0` adds an interactive Manifest view in the Playground, with current-source
metadata, copyable JSON and recovery from invalid edits. Follow the
[manifest guide and live example](https://getmate.dev/docs/manifest), or embed it with
`createPlayground(id, source, { view: 'manifest' })`. See
[inspector delivery verification](vault/docs/release/playground-manifest-validation.md).

### Static checks

Mate `0.14.0` adds a read-only checker with stable diagnostic codes and UTF-16 ranges:

```bash
bunx mate src/app.mate --check
bunx mate src/app.mate --check --json
```

The matching API is `Matec().check(source, file?)`. The first failing existing Mate
rule is reported without generating JavaScript, resolving imports or executing source.
Exit codes are 0 for checks passed, 1 for invalid source and 2 for usage/read failure.
See the [check contract and code catalog](vault/docs/tooling/static-check.md) and
[public verification](vault/docs/release/static-check-validation.md).

Mate `0.15.0` brings these codes and full ranges into VSCode Problems and Playground
markers, with keyboard source navigation, immediate stale-result clearing and
recovery. Follow the [check/JSON guide and live example](https://getmate.dev/docs/check),
the [VSCode extension guide](packages/vscode-mate/README.md), and
[editor delivery verification](vault/docs/release/editor-diagnostics-validation.md).

Mate `0.16.0` adds directory-wide independent checking with deterministic discovery,
exact path exclusions and structured project reports:

```bash
bunx mate . --check --json
bunx mate . --check --exclude tests/fixtures --exclude src/generated
```

Checking continues after individual failures. Empty selections and operational errors
exit 2; source errors exit 1. File diagnostics retain their codes and UTF-16 ranges.
See the [directory/CI guide](https://getmate.dev/docs/check#project-check),
[project contract](vault/docs/tooling/project-check.md) and
[public project-check verification](vault/docs/release/project-check-validation.md).

### Component graphs

Mate `0.17.0` exposes read-only source binding graphs with deterministic snapshot
fingerprints through the CLI and `Matec().graph(source, file?)`:

```bash
bunx mate src/app.mate --graph --json
```

Nodes and directed edges connect compiler-known declarations, references, render
targets and component imports. Node IDs belong to the chosen source/graph snapshot;
invalid source returns checker diagnostics and no partial graph. Follow the
[graph guide](https://getmate.dev/docs/graph), [schema and identity contract](vault/docs/tooling/component-graph.md)
and [public delivery verification](vault/docs/release/component-graph-validation.md).

### Compiler-bundled skills

Mate `0.18.0` includes offline language, diagnostics and graph guidance from the
installed compiler version:

```bash
bunx mate --skills
bunx mate --skill language
bunx mate --skill diagnostics --json
bunx mate --skill graph
```

The matching APIs are `Matec().skills()` and `Matec().skill(id)`. Canonical guidance
is embedded in native/WASM artifacts with explicit release/development metadata.
Follow the [offline guidance guide](https://getmate.dev/docs/skills),
[contract](vault/docs/tooling/bundled-skills.md) and
[public verification](vault/docs/release/bundled-skills-validation.md).

### Read-only repair plans

Mate `0.19.0` explains decision alternatives for readonly props, known snippet arity
and invalid shadow modes through the CLI and `Matec().repairPlan(source, file?)`:

```bash
bunx mate src/app.mate --repair-plan --json
```

Reports retain exact checker diagnostics and source identity, with typed facts and
explicit decisions. A plan does not make invalid source valid or apply changes.
Follow the [repair-plan guide](https://getmate.dev/docs/repair-plans),
[contract](vault/docs/tooling/repair-plans.md) and
[public delivery verification](vault/docs/release/repair-plans-validation.md).

## Requirements for Compiler Development

- Bun
- Rust toolchain (`rustup`, `cargo`)
- Emscripten (`emcc`) for WASM builds

## Quick Start

```bash
bun install
bun run doctor
bun run setup -- --yes
bun run dev
```

What these commands do:
- `doctor`: validates local prerequisites
- `setup`: builds grammar/compiler/playground artifacts and bundles the VSCode analysis/check runtime
- `dev`: starts dev watchers + Storybook

## Main Commands

```bash
# Setup and development
bun run setup
bun run dev

# Tests
bun run test:unit
bun run test:e2e
bun run test
bun run test:ci

# Storybook
bun run storybook
```

## Workspace Overview

- `packages/mate` -> Mate compiler runtime package
- `packages/highlighter` -> syntax highlighting + Monaco integration
- `packages/vite-mate-plugin` -> Vite transform for `.mate`
- `packages/jest-transformer` -> Jest transform for `.mate`
- `packages/playground` -> interactive browser playground
- `packages/storybook-playground-addon` -> Storybook addon integration
- `packages/tree-sitter-mate` -> grammar and queries
- `packages/compiler` -> Rust compiler sources and WASM runtime package (`@getmate/compiler`)
- `packages/vscode-mate` -> VSCode highlighting and compiler-backed language assistance
- `tests` -> unit and e2e suites

## Package Docs

Each package has its own README with usage examples:
- `packages/mate/README.md`
- `packages/highlighter/README.md`
- `packages/vite-mate-plugin/README.md`
- `packages/jest-transformer/README.md`
- `packages/playground/README.md`
- `packages/storybook-playground-addon/README.md`
- `packages/compiler/README.md`
- `packages/vscode-mate/README.md`

## Contributing

Please read `CONTRIBUTING.md` before opening pull requests.

## License

Apache-2.0. See `LICENSE`.

Project led by Walter Zalazar: https://github.com/wzalazar
