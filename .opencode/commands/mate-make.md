---
description: Create or continue a checklist-first feature workflow from the active session plan.
---

## Preflight

1. Check current branch and git status.
2. Detect whether `vault/features/<feature-name>/checklist.md` already exists.
3. If feature name is not explicit, infer from active session context and existing `vault/features/*` paths.

## Plan

1. Ensure branch is `feature/<feature-name>`.
2. Ensure checklist exists at `vault/features/<feature-name>/checklist.md`.
3. If checklist is missing, generate it from the active plan discussed in this session.
4. If F0 baseline commit is missing, create it.
5. Continue checklist execution with one active item (`[~]`) at a time.

## Commands

- Reuse the local skill `mate-make` as the execution policy source:
  - `.opencode/skills/mate-make/SKILL.md`
- Enforce commit traceability:
  - Conventional commit subject
  - `Feature: <feature-name>` footer
  - `Checklist: <ID>` footer
- Never mark `[x]` without implementation + commit reference.

## CI Watcher (Post-push)

After each push on a PR branch, start the CI watcher script:

```bash
bun scripts/ci-check-opencode.ts --pr <pr-number> --session <session-id> --cron-tag mate-ci-watch-pr<pr-number>
```

Recommended cron entry (every 3 minutes):

```cron
*/3 * * * * HOME=/Users/<user> GH_CONFIG_DIR=/Users/<user>/.config/gh /usr/bin/env bash -lc 'cd /Users/walter/Documents/mate-lang-v2/mate && bun scripts/ci-check-opencode.ts --pr <pr-number> --session <session-id> --cron-tag mate-ci-watch-pr<pr-number>' # mate-ci-watch-pr<pr-number>
```

If your system keyring is not available to cron, export `GH_TOKEN` for the cron job instead.

Script behavior:

- `pending`: keeps cron running, does nothing.
- `pass`: removes its own cron entry and exits.
- `fail`: removes its own cron entry, then sends a message to the same OpenCode session.

The script path is:

- `scripts/ci-check-opencode.ts`

## Sequence Diagram

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant MM as /mate-make flow
    participant GH as GitHub Checks
    participant CR as Cron
    participant SC as ci-check-opencode.ts
    participant OC as OpenCode Session

    Dev->>MM: Push PR branch
    MM->>CR: Register temporary cron job
    loop Every 3 minutes
      CR->>SC: Execute watcher script
      SC->>GH: gh pr checks <pr>
      alt Checks pending
        GH-->>SC: pending
        SC-->>CR: Exit (keep cron)
      else Checks pass
        GH-->>SC: pass
        SC->>CR: Remove cron entry (self-stop)
        SC-->>CR: Exit
      else Checks fail
        GH-->>SC: fail
        SC->>CR: Remove cron entry (self-stop)
        SC->>OC: Send prompt to same session
        OC-->>SC: Ack
      end
    end
```

## Verification

1. Confirm branch name is `feature/<feature-name>`.
2. Confirm checklist file exists and contains stable IDs (`F0..Fn`).
3. Confirm exactly one item is `[~]` while executing.
4. Confirm each `[x]` item has a `Commits:` line.

## Summary

- Report feature name, checklist path, current item status, and last commit used for traceability.

## Next Steps

1. Continue next pending checklist item automatically unless blocked.
2. On completion, prepare PR with governance rules.
