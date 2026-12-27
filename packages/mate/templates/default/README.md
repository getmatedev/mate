# Mate Application

## Project created by the Mate CLI

```bash
bun install
bun pm trust @getmate/mate @getmate/compiler
bun run dev
```

The CLI includes its matching Mate dependency in the generated project.

## Standalone starter archive

This starter was verified with Mate `0.9.0-beta.2`. Install that exact public
version before starting the standalone archive:

```bash
bun add -d --exact @getmate/mate@0.9.0-beta.2
bun pm trust @getmate/mate
bun run dev
```

`template.json` records the compatible range and tested version. Contributors can
override `MATE_VERSION` in the repository compatibility workflow to verify another
exact version within that range.

## Production output

```bash
bun run build
bun run preview
bun run mate --version
```

The starter source is MIT licensed; see `LICENSE`. Dependency licenses are
provided by their respective packages.

Documentation: https://getmate.dev/docs/get-started
Starter issues: https://github.com/getmatedev/templates/issues
Compiler and CLI issues: https://github.com/getmatedev/mate/issues
