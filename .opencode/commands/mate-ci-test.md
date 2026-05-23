---
description: Test CI watcher notification delivery to this OpenCode session.
---

Send a test message through the same delivery path used by the CI watcher.

## Usage

Target an explicit session:

```bash
bun scripts/ci-check-opencode.ts --session <session-id> --test-message "CI watcher ping"
```

## Notes

- This mode does not run `gh pr checks`.
- This mode does not require `--pr`.
- This mode requires `--session <session-id>`.
- Add `--dry-run` to validate command wiring without sending.
