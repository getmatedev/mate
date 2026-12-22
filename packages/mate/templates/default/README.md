# Mate Application

```bash
bun install
bun pm trust @getmate/mate @getmate/compiler
bun run dev
```

The CLI injects the compatible Mate dependency when this starter is bundled into
a generated project. Contributors testing the canonical source should use the
repository compatibility workflow to install the selected Mate version.

```bash
bun run build
bun run preview
bun run mate --version
```

The starter source is MIT licensed; see `LICENSE`. Dependency licenses are
provided by their respective packages.

Documentation: https://getmate.dev/docs/get-started
Starter issues: https://github.com/getmatedev/templates/issues
Compiler and CLI issues: https://github.com/getmatedev/mate/issues
