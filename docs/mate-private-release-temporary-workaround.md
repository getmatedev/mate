# Temporary workaround: bundled darwin-arm64 vendor in npm package

## Context

`@getmate/mate` currently bundles `darwin-arm64` runtime assets inside the npm package as a temporary workaround.

This was introduced because install-time downloads from GitHub Release assets are not publicly accessible in the current setup.

## What was changed

- `packages/mate/package.json` includes `vendor` in the `files` list.
- `.github/workflows/release.yml` copies `.release-assets/raw/darwin-arm64` into `packages/mate/vendor/darwin-arm64` before `semantic-release`.
- `.releaserc.json` publish command now includes `packages/vite-mate-plugin` so `@getmate/vite-plugin` is released with the same pipeline.

## Why this must be reverted

Once release assets are publicly downloadable, shipping platform binaries inside npm is no longer desired because it:

- increases package size,
- duplicates distribution channels,
- and bypasses the intended installer flow.

## Revert checklist (when assets are public)

1. Remove `vendor` from `packages/mate/package.json` `files`.
2. Remove the `Bundle darwin-arm64 binary in npm package` step from `.github/workflows/release.yml`.
3. Publish a new release and verify fresh install in a clean project:

```bash
npm install -D @getmate/mate
npx mate --version
```

4. Confirm `scripts/install.js` downloads assets successfully from release URLs.

## Owner note

Keep this workaround only while GitHub Release assets remain private/unreachable for anonymous installs.
