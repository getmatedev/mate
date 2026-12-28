# Internal Alpha Validation — 2026-12-28

## Scope and provenance

The maintainer approved internal maintainer/agent validation for F7 on 2026-12-28,
superseding the earlier three-external-tester threshold. This report records
internal local execution and GitHub-hosted CI, with exact versions and outcomes.

- Coordinator: [#102](https://github.com/getmatedev/mate/issues/102).
- Validation tracker: [#103](https://github.com/getmatedev/mate/issues/103).
- CI/harness source: `d73dfc8b21fb3915832642869c8b81e4c12f706a` on main.
- Website test source: `26edbdb477166a2aa4640fa677b8f90c2964e9af`.
- Primary public set: Mate `0.9.0-beta.3` and canonical starter `0.1.1`, matching
  the deployed website and version-pinned onboarding.
- Additional local public set: Mate `0.9.0-beta.5` and starter `0.1.1`.
- Starter source: `getmatedev/templates` at
  `95d69afd7232b5a94667f1166ba2d36f9d3edc3c`.

## Results

| Execution | Version and environment | Observed result |
| --- | --- | --- |
| Isolated public CLI and native workflow | beta.3; Darwin 25.3.0 ARM64, Node v22.22.0, Bun 1.3.13 | Passed, 1 E2E scenario in 10.7s |
| Isolated public CLI and native workflow | beta.5; Darwin 25.3.0 ARM64, Node v22.22.0, Bun 1.3.13 | Passed, 1 E2E scenario in 10.4s |
| Deployed-site browser suite | https://getmate.dev; selected runtime beta.3 | Passed, 6 scenarios in 5.5s |
| Hosted Linux public workflow | beta.3; Ubuntu 24.04 x64 GNU, kernel 7.0.0-1020-azure, Node v22.23.5, Bun 1.3.13 | Passed; downloaded JSON report inspected |
| Hosted Windows public workflow | beta.3; Windows 10.0.26100 x64 MSVC, Node v22.24.0, Bun 1.3.13 | Passed; downloaded JSON report inspected |
| Hosted Darwin public workflow | beta.3; macOS 15 / Darwin 24.6.0 ARM64, Node v22.24.0, Bun 1.3.13 | Passed; downloaded JSON report inspected |
| Hosted core checks | Main source d73dfc8 | Passed in run 52358499901 |
| Local mandatory gates | Workspace runtime baseline plus documentation-only scope updates | Passed: 25 Jest tests, 12 snapshots, 14 Storybook interactions, 4 grammar/runtime tests, 2 highlighter tests |

Hosted run: [52358499901](https://github.com/getmatedev/mate/actions/runs/52358499901),
dispatched with `public_version=0.9.0-beta.3`. All four jobs passed in attempt 2,
and all three platform reports were downloaded and inspected. Every platform
report identifies the selected beta.3 packages and starter 0.1.1 from revision
`95d69af`, with successful native execution and the complete application workflow.

## Exercised public-package behavior

The isolated harness runs outside the monorepo, installs public npm artifacts into
a separate consumer environment, and checks exact Mate package versions and
canonical starter provenance. Each successful report confirms:

1. Anonymous native archive downloads, matching checksums, and execution of both
   the compiler and grammar tooling for the actual target.
2. Public CLI version reporting, native compiler delegation, application creation,
   dependency installation, and exact runtime-version alignment.
3. Development counter interaction and HMR without a document reload.
4. Production build/preview and the exact nested-counter regression from #23.
5. Starter `0.1.1`, canonical revision `95d69af`, and the recorded starter digests.

Local commands used the existing runner with separate `MATE_REPORT_DIR` values
and the approved session temporary directory via `RUNNER_TEMP`/`TMPDIR`:

```bash
CI=1 MATE_VERSION=0.9.0-beta.3 MATE_REPORT_DIR=.release-validation/internal-2026-12-28-beta3-darwin-arm64 bun run test:public-install
CI=1 MATE_VERSION=0.9.0-beta.5 MATE_REPORT_DIR=.release-validation/internal-2026-12-28-beta5-darwin-arm64 bun run test:public-install
```

JSON/JUnit and browser reports are retained under the corresponding report
directories. Downloaded hosted reports are under `.release-validation/ci-52358499901/`.

## Exercised deployed-site behavior

Executed from the website repository:

```bash
PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e
```

The six scenarios verify the displayed runtime/CTA, interactive home counter,
playground loading, supplied-counter preview and editor updates, reactive nested
`strong` interpolation, redirect origin/query preservation, and installation/report
links. The playground editing scenario also asserts no uncaught page errors.

## Core and boundary coverage

Local pre-push gates passed:

```bash
CI=1 bun run test:ci
bun run --filter @getmate/tree-sitter-mate test
bun run --filter @getmate/highlighter test
```

The existing hosted core job additionally runs release policy/packaging checks,
public-install helper boundaries, compiler regressions, CLI/template provenance
checks, Vite integration tests, and Node/browser capture comparison. The hosted
public-install jobs execute `bun run test:public-install` with the selected exact
version and target. Local gate logs are in the session temporary directory under
`mate-gates-8xzvh4`.

## Findings and disposition

- No blocking installation, starter, or deployed-site defect was observed in the
  completed executions above.
- The first hosted Darwin attempt was cancelled before executing steps. GitHub
  reported failure to acquire a hosted runner and macOS ARM64 capacity constraints.
  A targeted retry completed successfully, and its Darwin report was inspected.
  The cancellation is a resolved infrastructure observation rather than an
  observed product defect. The local Darwin workflows also passed independently.
- Local Bun installs reported a blocked transitive `tree-sitter-javascript`
  postinstall. The tested native/CLI/dev/HMR/build/preview workflow still completed
  successfully. This observation is scoped to the executed workflow, rather than
  a claim about untested APIs.
- Existing language limitations remain documented in
  [[docs/language/mate-spec/known-gaps]]. Installer #126 and stable activation #129
  remain deferred outside the alpha milestone.

## Prior immutable-artifact evidence

The earlier [complete beta.5 matrix](https://github.com/getmatedev/mate/actions/runs/52095892781)
and signed artifact verification remain linked in the coordinator. The fresh beta.5
execution in this pass is local Darwin; earlier hosted beta.5 results are prior
evidence and are not presented as newly rerun.

## Validation conclusion

The required internal validation scenarios passed for the selected published
alpha: all three native targets, isolated CLI/application workflows, the live
website/playground, and the original nested-counter regression. No blocking
product defect was observed within these executed scenarios. Local core gates
also passed. The internal execution record satisfies the revised F7 validation
requirement; final issue/milestone closure follows documentation integration and
the coordinator's evidence audit.

Related: [[docs/release/public-alpha#Internal Validation Scope]],
[[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].
