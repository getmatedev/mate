---
name: mate-package-readme-writer
description: Generate package docs for npm libraries. Use when writing or updating README.md and CONTRIBUTING.md for packages, with runtime-only rules for npm/ dist folders.
metadata:
  author: Walter Zalazar
---

# Skill: mate-package-readme-writer

## Goal

Generate high-quality documentation for npm packages.

For standard packages, generate two files:

1. `README.md` (public, npm users)
2. `CONTRIBUTING.md` (contributors, local development)
3. `LICENSE` (project license text)

For runtime distribution folders like `npm/`, generate only:

1. `README.md` (public usage docs)

## Required Inputs

- package name
- package description
- installation command
- usage examples
- exported API
- CLI commands (if any)
- supported runtimes
- development commands
- build/test commands
- release process
- project structure

## Package-Level Policy

- Every package root under `packages/*` must include:
  - `README.md`
  - `CONTRIBUTING.md`
  - `LICENSE`
- Any runtime-only publish folder (for example a package `dist/` publish directory) must include:
  - `README.md` only (usage-focused)
  - no `CONTRIBUTING.md` unless explicitly requested
  - no `LICENSE` unless explicitly requested

## Logo Requirement

- All generated `README.md` files must include the Mate logo at the top.
- Logo must be centered and rendered with `width="150"`.
- Use HTML (not plain Markdown image) for sizing/alignment.
- Use this repo asset:

```html
<p align="center">
  <img src="https://raw.githubusercontent.com/getmatedev/mate/main/mate-logo.png" alt="Mate logo" width="150" />
</p>
```

## Rules

- Do not mix user docs with contributor docs.
- `README.md` must focus on install, usage, examples, API, runtimes.
- `CONTRIBUTING.md` must focus on local setup, commands, testing, structure, workflow.
- Prefer short, copy-pasteable examples.
- Include TypeScript examples when TS is supported.
- Include CLI usage only if package exposes a binary.
- If a package installs or manages a platform binary, README must include:
  - how the binary is installed (bundled, postinstall, or remote fallback)
  - where it is stored locally
  - how to run and verify it (`--version`)
  - the core commands the binary supports
- Avoid internal architecture in README unless users need it.
- Keep README useful for first-time npm visitors.
- Keep CONTRIBUTING useful for someone cloning the repo.
- Keep repository-facing content in English.

## Output

Generate:

- `README.md`
- `CONTRIBUTING.md` (package roots only)
- `LICENSE` (package roots only)

For runtime-only publish folders, generate only:

- `README.md`

Optionally suggest:

- `vault/docs/architecture.md`
- `vault/docs/release.md`
- `vault/docs/examples.md`

## Suggested README Structure

1. Logo
2. Package name + one-line value
3. Installation
4. Quick usage
5. API
6. CLI / Binary usage (if applicable)
7. Runtime support
8. Links to contributing/docs

## Binary-Managed Package Guidance

For packages like `@getmate/compiler` or `@getmate/mate` that install binaries, do not use a generic section like `## Runtime Files` as the main usage explanation. Prioritize practical operator docs:

1. install behavior (what happens during install)
2. binary verification command
3. executable commands and flags
4. troubleshooting for install-script trust/permissions

## Suggested CONTRIBUTING Structure

1. Local setup
2. Development commands
3. Build/test/lint
4. Project structure
5. Release workflow
6. PR/contribution checklist
