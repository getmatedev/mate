# VSCode Mate Extension

Language support for `.mate` files in VSCode.

## Included

- Language registration for `mate`
- Editor language configuration (comments, pairs, brackets)
- TextMate grammar baseline at `grammars/mate.tmLanguage.json`
- File icon theme contribution for `.mate` files
- Visual sample file at `samples/showcase.mate`

## Local Development

1. Open this repository in VSCode.
2. Open `packages/vscode-mate` as the active extension project.
3. Press `F5` to launch an Extension Development Host.
4. In the new window, open `packages/vscode-mate/samples/showcase.mate`.

## Enable Mate File Icons

1. Open Command Palette and run `Preferences: File Icon Theme`.
2. Select `Mate Icons`.

## Packaging Notes

If publishing is needed later, install `vsce` and run packaging commands from
`packages/vscode-mate`.

- Example: `npx @vscode/vsce package`

Publisher and marketplace metadata can be updated in
`packages/vscode-mate/package.json`.

## CI Publishing Gate

Marketplace publishing workflow is prepared but disabled by default.

- Workflow: `.github/workflows/publish-vscode-extension.yml`
- Required repository variable to enable publish: `ENABLE_VSCODE_MARKETPLACE_PUBLISH=true`
- Required repository secret: `VSCE_PAT`

Keep the gate disabled until the organization publisher is created in the
Visual Studio Marketplace.
