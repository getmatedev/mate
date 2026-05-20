# @getmate/mate

Mate distribution package with a bootstrap-style installer.

## Installation

```bash
npm install -D @getmate/mate
```

During `install`, the package downloads the precompiled artifact for your platform.

## Usage

```bash
npx mate --version
```

## Supported Targets (v1)

- `darwin-arm64` (Apple Silicon)
- `darwin-x64`
- `linux-x64-gnu`
- `win32-x64-msvc`

## Optional Environment Variables

- `MATE_DIST_BASE_URL`: Base URL used to download release assets.
- `MATE_DIST_TAG`: Release tag to use (defaults to `v<package-version>`).
- `MATE_GITHUB_TOKEN` (or `GITHUB_TOKEN`): Token used to download assets from private releases.

## Release Flow

- `semantic-release` calculates the next version from conventional commits.
- CI builds binaries per target and combines them with `mate.wasm` and `tree-sitter-mate.wasm`.
- Assets are published in GitHub Releases as `mate-v<version>-<target>.<ext>` plus `checksums.txt`.
- `@getmate/mate` is then published to npm using the same version.
