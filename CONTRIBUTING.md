# Contributing

Thanks for your interest in contributing to Mate.

## License and contribution terms

By submitting a contribution (pull request, patch, commit, issue content, or any other material), you agree that:

1. You have the right to submit the contribution.
2. The contribution is provided under the repository license (`Apache-2.0`).
3. You grant the project maintainer (Walter Zalazar) the right to relicense your contribution in future versions of the project (including a future transition to MIT).

If you do not agree with these terms, please do not submit contributions.

## Development setup

Use the Node.js version in `.nvmrc`, Bun 1.3.13 or newer, the Rust toolchain,
and Emscripten for compiler WASM development. From the repository root:

```bash
bun install
bun run doctor
bun run setup -- --yes
bun run dev
```

`setup` generates the grammar/compiler/playground artifacts consumed by the
workspace. Run it when preparing a checkout for development; generated artifacts
must correspond to their source changes.

## Common commands

```bash
bun run test:unit
bun run test:e2e
bun run test
bun run test:ci
```

`test:e2e` expects Storybook on port 6006. `test:ci` builds and serves Storybook
before running unit and browser tests. For focused package work:

```bash
bun run --filter @getmate/mate test
bun run --filter @getmate/vite-plugin test
bun run --filter @getmate/tree-sitter-mate test
bun run --filter @getmate/highlighter test
```

## Reporting and triage

Use the bug-report template and include exact package versions, operating system,
architecture, commands, minimal `.mate` source, and expected/actual behavior.
Reports are checked for reproducibility, linked to duplicates, and assigned to
the relevant repository:

- Compiler, CLI, integrations, or language behavior: this repository.
- Starter source or template packaging: [templates](https://github.com/getmatedev/templates/issues).
- Website, hosted playground integration, or site documentation: [website](https://github.com/getmatedev/website/issues).

Language examples should follow the grammar, current specification, and fixtures.
Proposed features in design issues are not evidence that a released compiler
supports them. See [the language specification](vault/docs/language/mate-spec/README.md).

Public-alpha trial reports follow [the testing guide](docs/public-alpha-testing.md).

## Pull requests

- Keep changes focused and small.
- Include tests when behavior changes.
- Update docs when public APIs or package names change.
- Use an Angular-style title and include `## Summary` and `## Test Plan`.
- Add one appropriate type label; see [PR governance](rules/01-pr-governance.md).
