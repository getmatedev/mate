# 009-public-alpha Checklist

Coordinator: https://github.com/getmatedev/mate/issues/102

## Scope and Decisions

- Execute the public-alpha milestones for `mate`, `website`, and `templates`.
- Retain Apache-2.0 for Mate and MIT for the website.
- The user selected MIT for the templates repository and starter code.
- Use the canonical versioned starter in `getmatedev/templates`, with a synchronized bundled copy in the CLI.
- Verify public artifacts on `darwin-arm64`, `linux-x64-gnu`, and `win32-x64-msvc`.
- Completion includes actual public access, release/deployment evidence, and at least three external trial reports.

## Git Setup

- [x] F0. Prepare `feature/public-alpha` in all three repositories and commit the checklist baseline.
  - Created: 2026-12-22T17:20:00Z
  - Commits: 30e80d6
  - Branches created in all three repositories.
  - Templates starts from `feature/templates-monorepo-release-e2e`.
  - The user authorized commits, push, PR creation, and merges after successful validation in all three repositories.

## Implementation

- [x] F1. Add MIT licensing to templates and prepare repository onboarding and reproducible bug reporting.
  - Created: 2026-12-22T17:20:00Z
  - Commits: mate `9507742`, templates `057d8ec`, website `66eacec`.
  - Verified: `bun run test` in templates passed; documentation, license files, and issue templates reviewed; `git diff --check` passed in all repositories.
  - Issues: `templates#2`, `mate#108`, `website#16`.
  - Validation: review license propagation, current setup instructions, and issue-form structure.
- [x] F2. Implement the experimental release-channel policy and public artifact inventory.
  - Created: 2026-12-22T17:20:00Z
  - Commits: 64e18fd
  - Verified: five release-policy unit tests passed and release artifact packaging smoke passed. Branch settings and actual publication are tracked in F6.
  - Issues: `mate#65`, `mate#109`.
  - Validation: unit tests for release gating/configuration behavior and workflow review.
- [~] F3. Publish the canonical starter contract and implement versioned bundled-copy synchronization.
  - Created: 2026-12-22T17:20:00Z
  - Commits: mate `1aa9597`, templates `cc01d6b`.
  - Issues: `templates#3`, `mate#107`.
  - Validation: package/manifest consistency, drift rejection, compatibility metadata, and generated-project behavior.
  - Implemented: committed-source packaging, provenance/digests, CLI synchronization, license propagation, drift checks, and compatibility CI wiring.
  - Verified: template validation and packaging regression passed; all 40 Mate CLI tests passed; canonical-source and injected-version checks passed.
  - Pending: actual template browser compatibility/E2E evidence requires the prohibited build step; keep this item in progress.
- [ ] F4. Align website runtime dependencies, displayed versions, examples, and installation guidance.
  - Created: 2026-12-22T17:20:00Z
  - Issues: `website#16`, `website#17`.
  - Validation: supported example behavior, browser runtime assets, and deployed page/playground smoke checks.
- [ ] F5. Verify the nested-markup regression and implement clean-install validation across supported targets.
  - Created: 2026-12-22T17:20:00Z
  - Issues: `mate#23`, `mate#110`.
  - Validation: exact original regression and create/dev/build/preview acceptance evidence using published artifacts.

## Publication and Completion

- [ ] F6. Integrate reviewed changes, open the repositories, publish compatible artifacts, and verify public access/deployment.
  - Created: 2026-12-22T17:20:00Z
  - Validation: anonymous repository and artifact access, CI status, release inventory, and the platform matrix.
- [ ] F7. Collect three external trial reports, triage findings, and update milestones from verified evidence.
  - Created: 2026-12-22T17:20:00Z
  - Issue: `mate#103`.
  - Validation: actual tester reports and linked follow-up dispositions.

## Working Tree Notes

- Existing Mate memory edits belong to the public-alpha planning work.
- Existing website work includes deletion of `public/favicon.svg` and untracked `.DS_Store` files; preserve these and exclude them from alpha commits.
- Local builds are disabled by the current agent instructions. Record any verification that cannot run under that constraint.
- The required pre-PR gate `bun run test:ci` invokes a Storybook build. This conflicts with the local-build prohibition and currently blocks the publication gate.
- The required `bun run --filter @getmate/tree-sitter-mate test` also invokes a build. It cannot run under the same instruction. The highlighter gate passed.
- Mark an item complete only with implementation, verification, and commit references. External tester evidence must come from real reports.

## Progress Log

- 2026-12-22T17:20:00Z — F0 — pending — Inspected all three working trees, created feature branches, recorded the selected MIT license, and received git workflow authorization.
- 2026-12-22T17:53:22Z — F1 — mate `9507742`, templates `057d8ec`, website `66eacec` — Added MIT licensing, contributor onboarding, and reproducible reporting templates.
- 2026-12-22T17:53:22Z — F2 — `64e18fd` — Added beta/stable publication policy, branch promotion guard, version synchronization, artifact inventory, and passing release tests.
- 2026-12-22T17:53:22Z — F3 — templates `cc01d6b` — Fixed release archives including local node_modules; verified committed-source packaging, checksums, and rejection of uncommitted source.
- 2026-12-22T17:55:40Z — F3 — mate `1aa9597` — Synced the canonical starter, added provenance/drift checks, and passed all 40 CLI tests. Browser compatibility verification is blocked by the local-build prohibition.

## Verification and Handoff

Passed:

- Mate: `bun run test:release` (5 tests).
- Mate: `bun scripts/release/smoke-test-artifact-packaging.ts`.
- Mate: `bun run --filter @getmate/mate test` (40 tests).
- Mate: `bun run --filter @getmate/mate check:template-source --source /Users/walter/Documents/getmate/templates`.
- Mate: `bun run --filter @getmate/mate check:template-versions`.
- Mate: `bun run --filter @getmate/highlighter test` (1 test).
- Templates: `bun run test` (manifest validation and 1 packaging regression test).

Blocked before push/PR publication:

- `bun run test:ci` builds Storybook.
- `bun run --filter @getmate/tree-sitter-mate test` builds the grammar/runtime.
- Template browser compatibility tests build the generated application.
- The global agent instruction prohibits builds, while the repository requires the full gate before push/PR updates. Resolve that instruction conflict before continuing publication.

Next:

1. Complete F3 browser compatibility validation and the required pre-PR gate once builds are permitted by the agent environment.
2. Continue F4 website/runtime alignment and F5 regression/platform validation.
3. Verify installation behavior carefully: the Mate install script currently reports that the compiler installer API is disabled, and release CI bundles only the Darwin native binary into npm packages. Public native downloads and Linux/Windows CLI behavior require explicit validation.
4. Push the canonical templates revision before the Mate change that references it, then complete source opening, branch-policy settings, release/deployment evidence, and external trials through F6/F7.

Related: [[docs/release/public-alpha]]
