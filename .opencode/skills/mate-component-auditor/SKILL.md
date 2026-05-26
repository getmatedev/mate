---
name: mate-component-auditor
description: Audit Mate component behavior using mate CLI AST/captures, compile output, and view validation
metadata:
  author: Walter Zalazar
---

## What I do
- Run strict component audits against the Mate language contract
- Validate parser/AST evidence, capture evidence, Lit output contract, and preview behavior
- Report `pass`, `fail/toolchain`, `fail/component`, or `warning` with command evidence

## Precondition
- Run setup first:
  - `bun run setup -- --yes`

If setup fails, stop with `fail/toolchain`.

## CLI resolution policy (mandatory)
- Always use the project-local CLI entrypoint, never a global `mate`.
- From repository root, use:
  - `node packages/mate/bin/mate.js`
- Optional helper for commands below:
  - `LOCAL_MATE="node packages/mate/bin/mate.js"`
- If command evidence shows a global binary path, audit is invalid and must be rerun.

## Audit pipeline
1. AST check
   - `$LOCAL_MATE <file>.mate --ast`
2. Capture check
   - `$LOCAL_MATE <file>.mate --captures`
3. Compile output
   - `$LOCAL_MATE <file>.mate --out <tmp-output>.js`
4. Lit contract validation on generated JS
   - must contain `LitElement`
   - must contain `render()`
   - must contain `customElements.define(`
5. Visual check
   - `$LOCAL_MATE view <file>.mate --port <n> --open` (or without `--open` in headless sessions)

## Severity rules
- `fail/toolchain`
  - setup fails
  - required CLI audit flags unavailable
  - compile command cannot run due toolchain state
- `fail/component`
  - component fails compile while intended valid
  - output breaks minimum Lit contract
  - AST/captures show unsupported structure for required behavior
- `warning`
  - component uses `{#for ... of ...}` while support parity is listed in `known-gaps.md`

## Output contract
- `Status`: pass | fail/toolchain | fail/component | warning
- `Component`: input file
- `Findings`: severity + file references
- `Missing`: explicit fixes
- `Evidence`: command and key output excerpt

Use report template:
- `assets/audit-report-template.md`

## References
- `docs/language/mate-spec/README.md`
- `docs/language/mate-spec/auditor-severity-contract.md`
- `docs/language/mate-spec/known-gaps.md`
