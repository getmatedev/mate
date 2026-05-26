# Mate Component Audit Report

## Status
- pass | fail/toolchain | fail/component | warning

## Component
- File: `<path/to/component.mate>`

## Toolchain Checks
- setup: `bun run setup -- --yes`
- ast: `mate <file>.mate --ast`
- captures: `mate <file>.mate --captures`
- compile: `mate <file>.mate --out <tmp>.js`
- view: `mate view <file>.mate --port <n>`

## Findings
- critical | major | minor - <finding> (`path:line`)

## Lit Output Checks
- `LitElement` present: yes/no
- `render()` present: yes/no
- `customElements.define` present: yes/no

## Known Gaps Applied
- `#for` warning applied: yes/no

## Missing
- concrete next actions to reach pass

## Evidence
- `<command>`
- `<key output excerpt>`
