# Runtime Distribution Strategy

This document defines what is shipped to end users and how release artifacts are assembled.

## Platform binary strategy (`@getmate/mate`)

Mate CLI binaries are built per target and packaged with stable target names:

- `darwin-arm64`
- `linux-x64-gnu`
- `win32-x64-msvc`

Release artifacts follow:

- `matec-v<version>-<target>.<ext>`
- `tree-sitter-mate-v<version>-<target>.<ext>`

For the public alpha, release assembly bundles all three native targets in the
npm packages. The current Mate installer API is disabled, so anonymous access to
GitHub assets alone does not provide an installation fallback. Bundling increases
package size but makes the installed CLI independent of that missing installer.

Native files are written with executable permissions even when downloaded CI
artifacts have lost their original mode. A future installer-based distribution
must be verified on every target before bundled binaries can be removed.

### Approved public-alpha scope

What: On 2026-12-27, the maintainer approved keeping all three native targets
bundled in npm for the public alpha and moving the download-installer criterion
from [#109](https://github.com/getmatedev/mate/issues/109) to post-alpha work.

Why: The bundled path already passes clean-install and create/dev/HMR/build/preview
checks on every supported target. Larger npm packages are the accepted tradeoff;
implementing a second installation path is not an alpha completion requirement.

Where: Artifact issue [#109](https://github.com/getmatedev/mate/issues/109),
coordinator [#102](https://github.com/getmatedev/mate/issues/102), and post-alpha
follow-up [#126](https://github.com/getmatedev/mate/issues/126), which retains the
original installer requirement and is outside the alpha milestone. Deferring it
does not claim that the disabled installer works.

Related: [[features/009-public-alpha/checklist]], [[docs/release/public-alpha]].

## Tree-sitter runtime strategy (`@getmate/tree-sitter-mate`)

Published package source is `packages/tree-sitter-mate/` and contains runtime-only files under `dist/`:

- `dist/artifacts/wasm/index.js` and `index.d.ts`
- `dist/artifacts/wasm/tree-sitter-mate.wasm`
- `dist/artifacts/queries/*`
- `dist/artifacts/vendor/<target>/tree-sitter-mate(.exe)`
- `dist/bin/tree-sitter-mate.js`

The WASM file is injected during release CI from the built grammar output.

This avoids `node-gyp` and postinstall compilation for end users.

## Compiler runtime strategy (`@getmate/compiler`)

Published package source is `packages/compiler/` with runtime artifacts assembled under `dist/`:

- `dist/artifacts/wasm/index.js`
- `dist/artifacts/wasm/matec-runtime.js`
- `dist/artifacts/wasm/matec.wasm`
- `dist/artifacts/vendor/<target>/matec(.exe)`
- `dist/bin/matec.js`

`build:dist` assembles development output for the local target. Release CI uses
`scripts/release/prepare-compiler-runtime-package.ts` to assemble the API wrapper,
CLI launcher, already-built WASM, and all native targets in a fresh checkout.
Development and release assembly share wrapper generation in `runtime-package.ts`.

## Publication verification

The publisher inspects `npm pack --dry-run --ignore-scripts` output for every
package before publishing any of them. Declared `main`, `module`, `types`, `bin`,
and `exports` paths must be present, including wildcard exports.

The published compiler `0.8.0` package was observed missing its API entrypoint and
CLI launcher despite declaring both. Unit tests now exercise fresh package
assembly, an actual Node API import, native launcher execution with a fixture,
and packed-file validation. The corrected `0.9.0-beta.2` release passed anonymous
tarball/entrypoint/target checks and public starter build/preview validation;
see [[docs/release/public-alpha#Public Beta 0.9.0-beta.2 Verification]].

The subsequent OIDC release `0.9.0-beta.3` passed the same public artifact checks,
registry-signature/provenance verification for all six packages, and the full
three-target create/dev/HMR/build/preview matrix. It includes canonical starter
0.1.1; see [[docs/release/public-alpha#Public OIDC Beta 0.9.0-beta.3 Verification]].

Related: [[docs/release/public-alpha]], [[docs/mate-private-release-temporary-workaround]]
