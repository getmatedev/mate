# 010-ci-efficiency Checklist

Tracking: https://github.com/getmatedev/mate/issues/134

## Scope

- Give documentation-only Mate changes a dependency-free, lightweight CI path.
- Preserve the existing required check names and the main promotion guard.
- Use full validation for product/configuration changes, manual runs, and uncertain change sets.
- Calculate release necessity with the configured semantic-release dry run before native/WASM builds.
- Preserve beta-only publication, tested-head checks, native OIDC identity, and package validation.
- The maintainer approved the scoped build/test exception in the global agent instructions.

## Execution

- [x] F0. Create the dedicated branch and commit this baseline.
  - Created: 2026-12-28T23:54:32Z
  - Commits: `5cc3484`.
- [x] F1. Implement conservative change detection and documentation-only CI routing.
  - Created: 2026-12-28T23:54:32Z
  - Commits: `03efea4`, `6d653ed`.
  - Verified: the original workflow contract failed first; all 8 CI-policy tests pass, including real git comparisons, malformed event fallback, whitespace rejection, and a checkout without node_modules.
  - Tests: documentation allowlist, mixed/unknown/deleted/renamed paths, malformed/missing event data, initial pushes, manual runs, real git merge-base/diffs, and classifier failures.
  - Workflow contracts: static names for all three platform checks, an always-run required core gate, full checks for runtime changes, no workflow-level path filtering.
- [x] F2. Plan releases before native/WASM builds using the configured semantic-release API.
  - Created: 2026-12-28T23:54:32Z
  - Commits: `e972a05`.
  - Verified: 28 release tests pass, including actual semantic-release analysis in isolated repositories for default docs/no-release, fix/candidate, and configured docs/candidate cases. No prepare/publish markers, tags, or remote refs are changed by planning. Artifact packaging smoke passes.
  - Tests: no-release/candidate/error results, dry-run configuration, unchanged environment, real local-repository commit analysis, no prepare/publish/tag mutations, and native-beta source guards for planning.
- [x] F3. Document and validate the CI-efficiency implementation.
  - Created: 2026-12-28T23:54:32Z
  - Commits: `5254a2f`.
  - Verified: 8 CI-policy tests, 28 release tests, artifact packaging smoke, and all three mandatory local gates passed. Gate logs: `mate-gates-VUYHZ8` in the session temporary directory.
  - Gates: CI-policy and release tests; artifact packaging smoke; `CI=1 bun run test:ci`; grammar/runtime and highlighter tests.
  - At implementation handoff, live native-beta planning and a docs-only PR remained rollout observations; their subsequent real evidence is recorded under F4.
- [x] F4. Verify the live documentation route and native-beta no-release plan.
  - Created: 2026-12-29T01:33:17Z
  - Commits: `c50efd4`, `5d490e7`.
  - Verified: PR #136 at `c50efd4` passed Tests run `52426300740`: classifier 11s, lightweight core 10s, all three public-install jobs skipped with empty steps and no assigned runner. Merged as `d853042`.
  - Verified: beta push `52426576765` repeated the lightweight route; dispatcher `52426638555` launched native-beta `52426678665` at `d853042`. Preflight ran analysis with matching tested/source SHAs, found no candidate, and skipped native/WASM/publication jobs without assigned runners. Release/tag state is unchanged.
  - Observe the implementation's beta push, then a real documentation-only PR and its beta push. Preserve source SHAs and run/job evidence.
  - Require passing lightweight core checks, three skipped/unassigned public-install jobs, executed commit analysis, and skipped native/WASM/publication jobs for a no-release result.
- [x] F5. Promote the verified workflows to main and close the rollout.
  - Created: 2026-12-29T01:33:17Z
  - Commits: `923b1e6`, `258be8c`.
  - Verified: PR #138 promoted beta `2b30009` to main `258be8c` after guard run `52427496583` and full Tests run `52427496540` passed. Post-main full Tests `52428150421` passed every job; branch protection remains intact. #134 closed with [final evidence](https://github.com/getmatedev/mate/issues/134#issuecomment-8171046569).
  - Require the beta-source guard, full promotion validation, post-main validation, and final evidence in #134 before closure.

## PR Gate

The original request was to open the implementation PR without merging it. PR
[#135](https://github.com/getmatedev/mate/pull/135) passed full validation and was
subsequently merged into beta at `eb31bde54d794bfa59b9139d704462198eea5878`.

The maintainer then authorized continuing the rollout: verify live behavior with
a documentation-only PR, promote beta to main after passing checks, and close
#134 with actual evidence. Required local pre-push gates still apply to each PR.

## Decisions

- Documentation allowlist: root README/CONTRIBUTING Markdown and Markdown under docs/ or vault/. Everything else defaults to full validation.
- Explicit platform jobs retain their existing required names even when skipped; avoid conditional matrix expansion changing check names.
- A failed classifier must fail the required core check rather than make every required job skip successfully.
- The planner uses the repository configuration and only forces dry-run mode; it does not duplicate conventional-commit rules or change GitHub identity fields.

## Progress Log

- 2026-12-28T23:54:32Z — F0 — `5cc3484` — Started feature/ci-efficiency from beta with a clean working tree and verified the active scoped build exception.
- 2026-12-29 — F1 — `03efea4`, `6d653ed` — Added fail-closed change detection, the dependency-free documentation route, static platform check names, and passing CLI/git/workflow regression tests.
- 2026-12-29 — F2 — `e972a05` — Added native-context dry-run planning before builds, shared version validation, source consistency checks, and real analysis tests proving configured rules and publication side-effect exclusion.
- 2026-12-29 — F3 — `5254a2f` — Documented the routing/guard contracts and rollout checks; all required local gates passed. Remote full-path PR validation is the next integration gate.
- 2026-12-29T01:33:17Z — F4 — Resumed rollout after #135 merged into beta; documented the live acceptance procedure and retained separate evidence requirements for planning and skipped jobs.
- 2026-12-29T01:37:37Z — F4 — `c50efd4`, `d853042` — Merged documentation PR #136 after observing the lightweight route and unassigned platform jobs in run `52426300740`; native-beta analysis remains to be verified.
- 2026-12-29T01:38:50Z — F4 — `c50efd4`, `d853042` — Verified the beta push and automatic native-beta no-release plan; every artifact builder/publication job was skipped without an assigned runner. F4 complete; F5 promotion is next.
- 2026-12-29T01:49:19Z — F5 — `923b1e6`, `258be8c` — Synced main history through evidence PR #137 and merged promotion #138 at the exact tested head. Full pull-request checks and the source guard passed; post-main validation is pending.
- 2026-12-29T01:55:36Z — F5 — `258be8c` — Post-main full validation passed in run `52428150421`, protection checks matched the approved policy, and #134 closed with live evidence. All execution items complete; final documentation records this verified result.

Related: [[docs/release/ci-efficiency]], [[docs/release/public-alpha]], [[docs/release/runtime-distribution]].
