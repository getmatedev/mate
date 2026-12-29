# CI Validation Routes

The Tests workflow always runs for the existing main/beta push and pull-request
events. It classifies the change set before selecting expensive steps.

## Documentation route

A nonempty change set is documentation-only when every changed path is:

- root `README.md` or `CONTRIBUTING.md`;
- a `.md` file below `docs/` or `vault/`.

This route checks the Git diff for whitespace errors and runs the dependency-free
CI policy suite. It does not install workspace dependencies, bootstrap native/WASM
artifacts, start browser suites, or reserve platform runners.

The legacy required core check, `Run Tree-sitter Grammar Tests`, reports the chosen
route and runs its lightweight checks. The three `Public install (<target>)` jobs
have static names and are skipped on this route. GitHub accepts skipped jobs for
required checks; workflow-level path filters are avoided because they can leave
required checks pending.

## Full route

Product files, package metadata/lockfiles, workflow/scripts changes, and unknown
paths run the existing core suite and all three public-install targets. Markdown
inside packages is deliberately not in the documentation allowlist.

Manual validation always uses the full route, including the selected
`public_version`. Missing/invalid event data, initial pushes, empty diffs,
unavailable history, and checkout/comparison mismatches also use full validation.
PRs compare the merge base with the PR head; pushes compare their before/after
commits. Rename detection is disabled when collecting paths so both the original
and destination paths are checked.

A classifier failure cannot make the required checks all skip successfully: the
core job runs with `always()` and rejects failed/skipped/cancelled classification
or missing/malformed outputs before further validation.

## Local checks

```bash
bun run test:ci-policy
bun run test:release
bun scripts/release/smoke-test-artifact-packaging.ts
```

The CI-policy suite includes a checkout without node_modules, actual git
comparisons/CLI outputs, and workflow contracts for the protected check names.
Release tests include real configured semantic-release dry runs against temporary
local repositories, including custom release rules and assertions that prepare,
publish, tags, and remote refs are untouched.

The repository's mandatory pre-push gates still apply to development work:

```bash
CI=1 bun run test:ci
bun run --filter @getmate/tree-sitter-mate test
bun run --filter @getmate/highlighter test
```

After merge, verify a real documentation-only PR's skipped platform jobs and the
native-beta preflight's no-release disposition. Manual Tests dispatches deliberately
remain full validation and are not a way to force the documentation route.
