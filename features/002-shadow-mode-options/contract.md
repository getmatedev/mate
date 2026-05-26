# Shadow Mode Contract

## Scope

This contract defines how Mate resolves Shadow DOM mode during compilation.

## Allowed Values

- `none`
- `open`
- `closed`

Values are case-insensitive when parsed from project config and component directives.

## Resolution Order

1. Component declaration (highest priority)
2. Project configuration
3. Internal default: `none`

## Component Declaration

Components can declare shadow mode in source using:

`mate:shadow=<mode>`

When multiple declarations are present, the last valid declaration wins.

## Project Configuration

Vite plugin accepts:

`matePlugin({ shadow: 'none' | 'open' | 'closed' })`

If omitted or invalid, the project mode falls back to `none`.

## Invalid Values

Invalid values do not stop compilation.

- Invalid project mode -> fallback to `none`
- Invalid component declaration -> ignored

This behavior keeps dev flow stable while maintaining deterministic output.
