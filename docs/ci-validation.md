# CI Validation Routes

The Tests workflow always runs for the existing main/beta push and pull-request
events. It classifies the change set before selecting expensive steps.

## Documentation route

A nonempty change set is documentation-only when every changed path is:

- root `README.md` or `CONTRIBUTING.md`;
- a `.md` file below `docs/` or `vault/`, except canonical sections bundled into
  compiler guidance. Paths selected by `packages/compiler/dev/src/skills.json`
  are runtime build inputs and always require full validation.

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
inside packages is deliberately not in the documentation allowlist. Canonical
guidance documents also use this route, even when only Markdown changed. The
classifier reads their path list from the checked-in catalog without dependencies.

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

## Live rollout verification

Record the source SHA and run URL for each observation, so later workflow changes
cannot be mistaken for the version under test.

1. Open a PR against beta containing only allowlisted documentation changes. The
   classifier must select the documentation route rather than a fallback. The core
   check must pass its classification guard and CI-policy tests, with dependency
   installation, bootstrap, browser suites, and other full-only steps skipped.
2. Inspect all three statically named public-install jobs. Each must conclude
   `skipped`, have no executed steps, and have no assigned runner. A pending or
   cancelled platform job is not evidence that documentation routing worked.
3. After merging the PR, verify the beta push uses the same lightweight route.
   Follow its successful Tests run through the dispatcher to the native-beta
   Release run; confirm the tested source and release source match that beta head.
4. For commits with no release candidate, the planning log must report
   `[release] No candidate; native/WASM builds are unnecessary`. Native builders,
   the WASM builder, and semantic-release publication must all be skipped. Check
   that no new release or tag was created. A skipped preflight alone is not proof
   that commit analysis ran.
5. Promote beta to main through the existing source guard and required checks.
   A promotion that also contains the routing/workflow implementation must use
   full validation, even if its latest commit only changes documentation.

Manual Tests dispatches deliberately remain full validation and are not a way to
force the documentation route. Local candidate/error fixtures complement these
observations; do not publish a synthetic release just to test the no-release path.

Evidence is maintained in `vault/docs/release/ci-efficiency.md` and the execution
checklist at `vault/features/010-ci-efficiency/checklist.md`.
