# @getmate/mate

Mate distribution package with a bootstrap-style installer.

## Installation

```bash
bun add -d @getmate/mate
```

During `install`, the package downloads the precompiled artifact for your platform.

## Usage

```bash
npx mate --version
```

## CLI Commands

```bash
# Version
mate version
mate --version
mate -V

# Project commands
mate create my-app
mate dev
mate build

# File commands
mate run ./component.mate
mate run ./component.mate --out ./component.js
mate run ./component.mate --watch
mate preview ./component.mate --open --port 4173
```

### Notes

- Mate files (`.mate`) are compiled by Mate compiler integration, not by `tsc`.
- `mate run` prints compiled JavaScript to `stdout` by default and writes files only when `--out` is used.

```js
import { version } from '@getmate/mate';
console.log(version);
```

## Supported Targets (v1)

- `darwin-arm64` (Apple Silicon)
- `linux-x64-gnu`
- `win32-x64-msvc`

## Optional Environment Variables

- `MATE_DIST_TAG`: Release tag to use (defaults to `v<package-version>`).
- `MATE_GITHUB_TOKEN` (or `GITHUB_TOKEN`): Token used to download assets from private releases.

## Release Flow

- `semantic-release` calculates the next version from conventional commits.
- CI builds binaries per target and combines them with `mate.wasm` and `tree-sitter-mate.wasm`.
- Assets are published in GitHub Releases as `mate-v<version>-<target>.<ext>` plus `checksums.txt`.
- `@getmate/mate` is then published to npm using the same version.

## Template Maintenance

- The scaffold template at `templates/default/package.json` must stay aligned with workspace package versions.
- Update template dependency ranges automatically with:

```bash
bun run --filter @getmate/mate sync:template-versions
```

- Verify template version sync (used in CI) with:

```bash
bun run --filter @getmate/mate check:template-versions
```
