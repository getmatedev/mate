# AGENTS

Guidance for coding agents working in this repository.

## Repo Overview
- Monorepo managed with Bun workspaces.
- Workspaces: `packages/*`, `tests`.
- Main stacks: JS/TS, Rust, Tree-sitter grammar.

## Source of Truth Commands
Use root scripts from `package.json`:

```bash
bun run doctor
bun run setup
bun run dev
bun run test:unit
bun run test:e2e
bun run test
bun run test:ci
bun run storybook
```

## Workspace Commands
- Tests: `bun run --filter tests test:unit`
- Grammar tests: `bun run --filter @getmate/tree-sitter-mate test`
- Highlighter tests: `bun run --filter @getmate/highlighter test`
- Playground build: `bun run --filter @getmate/playground build`
- Storybook addon build: `bun run --filter @getmate/storybook-playground-addon build`
- Compiler build: `bun run --filter @getmate/compiler build`

## Build Notes
- `bun run setup` orchestrates grammar/parser/playground setup.
- Rust compiler direct builds still available:
  - `make cli -C packages/compiler`
  - `make wasm -C packages/compiler`
- Tree-sitter grammar lives in `packages/tree-sitter-mate`.

## Code Style
- Follow local style in each file; avoid unrelated reformatting.
- JS/TS mostly uses ESM imports, single quotes, and 2-space indentation.
- Keep CommonJS where files are already CommonJS (example: node-specific highlighter internals).
- Rust follows standard formatting and naming conventions.

## Key Paths
- Compiler runtime package: `packages/mate`
- Highlighter: `packages/highlighter`
- Vite plugin: `packages/vite-mate-plugin`
- Jest transformer: `packages/jest-transformer`
- Playground: `packages/playground`
- Storybook addon: `packages/storybook-playground-addon`
- Rust compiler sources: `packages/compiler/dev/src`
- Tree-sitter grammar: `packages/tree-sitter-mate/dev/grammar.js`, `packages/tree-sitter-mate/dev/queries`
- Tests: `tests/src`, Storybook config in `tests/.storybook`

## Guardrails
- Do not modify generated artifacts unless you intentionally ran required build/setup commands.
- Keep changes scoped to the relevant package/workspace.
- Keep docs in sync when package names, commands, or public APIs change.
- Use Bun commands in docs/scripts; do not reintroduce npm-only workflows.

## PR Rules
- Rule: every pull request must follow repository PR governance.
- See `@rules/01-pr-governance.md`.
- When creating/executing a feature plan, use `/mate-make`.

## CI Follow-up Default
- After each `git push` on a PR branch, proactively check status with `gh pr checks <pr-number>`.
- If any check fails, inspect logs with `gh run view <run-id> --job <job-id> --log`, apply a fix, commit, and push without waiting for user prompt.
- Repeat until checks are green or a hard blocker appears.
- Report each cycle concisely: failing check, fix commit, new state.

## Language Rules
- Rule: all repository-facing content must be in English.
- See `@rules/02-language-policy.md`.

## Testing Rules
- Rule: distinguish pure vs impure functions and prioritize pure units for testability.
- See `@rules/03-pure-impure-testing.md`.

## Mate Language Rules
- Rule: when writing about Mate syntax/semantics, verify against repository language source of truth first.
- See `@rules/04-mate-language-source-of-truth.md`.

## Mate Author
- See `@.opencode/skills/author.md`.

## Local Skills
- `mate-pull-request`: enforce PR metadata (issue linkage, labels, and validation checklist).
- `mate-make`: command-first workflow to initialize and continue checklist-first feature execution from the active session plan.
- `/mate-memory`: force memory synchronization and relation-linking across `vault/docs`, `vault/features`, and `vault/memory`.
- `mate-language-foundation`: establish Mate language semantics before parser/compiler changes or Lit-to-Mate migrations.
- `mate-spec-governance`: manage expected/current/gap language decisions with evidence before implementation updates.
- `mate-component-auditor`: audit Mate components through setup, AST/captures, compile output, and `mate view` validation.
- `mate-memory-keeper`: persist and recover project memory from `vault/docs`, `vault/features`, and `vault/memory`.
