# Temporary workaround: bundled darwin-arm64 vendor in npm package

## Context

`@getmate/mate` originally bundled only `darwin-arm64` runtime assets inside the npm package as a temporary workaround.

This was introduced because install-time downloads from GitHub Release assets are not publicly accessible in the current setup.

## What was changed

- `packages/mate/package.json` includes `vendor` in the `files` list.
- `.github/workflows/release.yml` copies `.release-assets/raw/darwin-arm64` into `packages/mate/vendor/darwin-arm64` before `semantic-release`.

## Future installer-based distribution

Once release assets are publicly downloadable and a working installer has been
implemented and verified, bundled native assets can be reconsidered because they:

- increases package size,
- duplicates distribution channels,
- and bypasses the intended installer flow.

## Migration checklist (after the installer is verified)

1. Remove `vendor` from `packages/mate/package.json` `files`.
2. Remove the corresponding native bundling steps from `.github/workflows/release.yml`.
3. Publish a new release and verify fresh install in a clean project:

```bash
bun add -d @getmate/mate
bunx mate --version
```

4. Confirm `scripts/install.js` downloads assets successfully from release URLs.

## Owner note

The alpha implementation bundles all supported native targets because the current
installer API is disabled. Keep that behavior until an installer migration has
actual platform evidence; public repository visibility by itself is insufficient.

## Public Alpha Follow-up

[mate#109](https://github.com/getmatedev/mate/issues/109) is closed with verified
anonymous artifact access and the maintainer-approved bundled distribution.
Download-based installation is deferred to post-alpha
[mate#126](https://github.com/getmatedev/mate/issues/126), outside the alpha milestone.
The accepted size/reliability tradeoff is recorded in
[[docs/release/runtime-distribution#Approved public-alpha scope]].

Related: [[docs/release/public-alpha]], [[docs/release/runtime-distribution]]
