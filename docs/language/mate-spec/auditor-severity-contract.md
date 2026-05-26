# Mate Component Auditor Severity Contract

This contract defines how `mate-component-auditor` reports failures and warnings.

## Severity Levels

## `fail/toolchain`

Use when the audit pipeline cannot run reliably.

- `bun run setup -- --yes` fails.
- CLI audit commands are unavailable (`--ast`, `--captures`, compile output step).
- Required runtime dependency (`matec` binary) is missing after setup.

## `fail/component`

Use when toolchain is available but component output violates expectations.

- AST or captures indicate invalid/unsupported structure for audited feature set.
- Compilation fails for a component intended to be valid.
- Generated Lit output misses core contract elements (`LitElement`, `render()`, `customElements.define`).

## `warning`

Use for known partial support or uncovered semantics.

- Component uses `{#for ... of ...}` while support parity is not yet validated end-to-end.
- Non-blocking style or consistency concerns.

## Decision Rules

1. If toolchain is broken, always report `fail/toolchain` first.
2. If toolchain is healthy, evaluate component behavior and report `fail/component` on hard contract breaks.
3. Keep `#for` as `warning` until `known-gaps.md` marks the gap as closed.

## Evidence Requirements

Every verdict must include:

- command executed,
- relevant output excerpt,
- affected file path,
- final status reason.
