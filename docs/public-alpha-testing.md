# Public Alpha Testing

The [public-alpha coordinator](https://github.com/getmatedev/mate/issues/102)
tracks readiness, artifact versions, supported targets, and verification evidence.
Use the exact published version recorded for your trial; record it in the report.

## Trial workflow

1. Follow the installation and project-creation instructions in the root README.
2. Record the CLI version with `bun run mate --version` in the generated project.
3. Start development with `bun run dev`, open the displayed URL, and click the counter.
4. Change the counter text, save, and check that the running application updates.
5. Run `bun run build`, then `bun run preview`, and verify the counter again.
6. Try a small component using syntax documented for the selected compiler version.
7. Report both successful steps and failures, including documentation that was unclear.

The advertised native targets are `darwin-arm64`, `linux-x64-gnu`, and
`win32-x64-msvc`. A platform is considered verified only when its result is linked
from [the installation validation issue](https://github.com/getmatedev/mate/issues/110).

## What to include

- Exact Mate/compiler/playground and starter versions, where relevant.
- Operating system and architecture, Node.js version, Bun version, and browser.
- Whether this was a clean installation or an upgrade.
- Commands and steps, the smallest reproducing component, and relevant output.
- Expected behavior and actual behavior, including successful parts of the trial.
- The release/artifact URL and links to any related existing issues.

File compiler and CLI reports in [Mate](https://github.com/getmatedev/mate/issues/new/choose),
starter reports in [Templates](https://github.com/getmatedev/templates/issues/new/choose),
and website reports in [Website](https://github.com/getmatedev/website/issues/new/choose).
Link trial reports from [the external testing tracker](https://github.com/getmatedev/mate/issues/103).

## Current scope

Mate is experimental. Use the released language documentation and the
[known-gap list](../vault/docs/language/mate-spec/known-gaps.md) as the support
reference. Props, slots, routing, and other open design proposals need their own
implementation and verification before examples should rely on them.

Maintainers reproduce actionable findings, link duplicates, and prioritize
installation and starter failures before extending the language surface.
