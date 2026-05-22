# Mate CLI v1 Contract

## Goal

Define the command surface and architecture boundaries for the developer environment feature.

## Command Surface

- `mate create <app>`
- `mate dev`
- `mate build`
- `mate run <file.mate> [--out <file.js>] [--watch]`
- `mate preview <file.mate> [--open] [--port <n>]`
- `mate version` (aliases: `mate --version`, `mate -V`)

## Command Behavior

### `mate run`

- Compiles a `.mate` file using the Mate compiler engine.
- Prints compiled JavaScript to `stdout` by default.
- Writes to disk only when `--out` is provided.
- Returns non-zero exit code on validation or compilation errors.

### `mate dev`

- Starts a Vite development server with Mate integration.
- Uses explicit component imports in application code (no auto-discovery).

### `mate preview`

- Starts a preview session for a single `.mate` target.
- Supports browser opening and custom port selection.

### `mate build`

- Runs production build through Vite pipeline with Mate integration.

### `mate create`

- Scaffolds a Vite-based project configured for explicit `.mate` imports.

## Architecture Boundaries

### Node CLI Orchestrator

- Owns command routing and argument parsing.
- Owns project-level workflow commands (`create`, `dev`, `build`, `preview`, `version`).
- Owns process and output conventions (`stdout`/`stderr`, exit codes).

### Rust Compiler Engine

- Owns `.mate -> JavaScript` transformation.
- Exposed through existing Mate runtime integration.
- Used by `run` and other command paths that require direct compilation.

## Non-Goals for v1

- Automatic folder-based component discovery.
- Implicit global registration based on directory precedence.

## Acceptance Criteria for This Contract

- Command names and signatures are frozen for implementation.
- Explicit-import component model is frozen for v1.
- Routing boundary between Node orchestrator and compiler engine is documented.
