---
description: Start or run the PR CI watcher flow.
---

Run the CI watcher script for a PR and keep notifications tied to this OpenCode session.

## Usage

```bash
bun scripts/ci-check-opencode.ts --pr <pr-number> --session <session-id> --cron-tag mate-ci-watch-pr<pr-number>
```

If you are already in the correct session, you can use `--continue` instead of `--session <session-id>`.

## Cron Example (every 3 minutes)

```cron
*/3 * * * * HOME=/Users/<user> GH_CONFIG_DIR=/Users/<user>/.config/gh /usr/bin/env bash -lc 'cd /Users/walter/Documents/mate-lang-v2/mate && mkdir -p .opencode/tmp/ci-watch && bun scripts/ci-check-opencode.ts --pr <pr-number> --continue --cron-tag mate-ci-watch-pr<pr-number> >> .opencode/tmp/ci-watch/pr-<pr-number>.log 2>&1' # mate-ci-watch-pr<pr-number>
```

## Notes

- Runtime files are stored in `.opencode/tmp/ci-watch`.
- The watcher auto-stops its own cron entry on `pass` or `fail`.
- On `fail`, it notifies the same OpenCode session.
