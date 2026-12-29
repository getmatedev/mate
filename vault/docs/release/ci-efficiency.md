# CI Efficiency

## Documentation routing

What: Ordinary Markdown-only changes use lightweight checks, while product,
configuration, manual, and uncertain changes use full validation.

Why: Public-alpha documentation updates repeatedly waited for hosted ARM64 capacity
despite having no runtime changes.

Where: `scripts/ci/`, `.github/workflows/tests.yml`, and `docs/ci-validation.md`.
Only root README/CONTRIBUTING and Markdown under docs/ or vault/ are allowlisted.

Learned: Required check names are a compatibility contract. Explicit platform jobs
preserve their names on skips; an always-run required core gate rejects classifier
failure instead of accepting a chain of skipped jobs. Rename sources, missing
history, and unknown event data must default to full validation.

## Early release planning

What: Native release-branch preflight computes a release plan through the configured
semantic-release API in dry-run mode before scheduling native/WASM builds.

Why: Head acceptance alone does not establish that commits warrant a release.
Planning with the real configuration avoids duplicating commit-analysis rules.

Where: `scripts/release/plan-release.mjs`, `run-semantic-release.ts`, and
`.github/workflows/release.yml`. Shared version parsing remains in one module.

Learned: Dry-run still runs verification and release-note generation and checks
push permission. The current verification hooks validate context/authentication;
artifact-dependent work stays in prepare/publish. Planning needs full Git history
and dependency installation, but no native/WASM artifacts. Candidates are checked
against the validated source SHA. GitHub identity, branch/channel, and OIDC guards apply
before planning exactly as they do before publication.

## Evidence and rollout

- Tracking: [#134](https://github.com/getmatedev/mate/issues/134).
- Eight CI-policy tests pass, including the no-dependency checkout and real git/CLI cases.
- Twenty-eight release tests pass, including configured real dry-run analysis and no publication/tag side effects.
- Artifact packaging smoke passes.
- Implementation [PR #135](https://github.com/getmatedev/mate/pull/135) passed
  [full validation](https://github.com/getmatedev/mate/actions/runs/52419328173)
  and merged into beta at `eb31bde54d794bfa59b9139d704462198eea5878`.
- Live observations are recorded below separately from local fixtures.
- The maintainer authorized the live rollout and subsequent beta-to-main promotion
  after successful checks. `docs/ci-validation.md` defines the observed job/runner,
  source-SHA, planning, and no-publication evidence required before closing #134.

### Documentation-only PR

What: [PR #136](https://github.com/getmatedev/mate/pull/136), head
`c50efd40ee17dec74cde8b6ccd544b5450bfb40e`, passed the real lightweight path in
[Tests run 52426300740](https://github.com/getmatedev/mate/actions/runs/52426300740).
It merged into beta at `d85304243aa23f91c60850355d4b2b7af3575ac5`.

Why: Workflow fixtures cannot prove hosted-runner assignment or actual job skips.

Where: The classifier logged `Allowlisted Markdown changes only: lightweight
validation` and passed in 11 seconds. The required core check passed in 10 seconds,
running its classification guard and CI-policy tests. Dependency installation,
bootstrap, browsers, and every other full-only step were skipped.

Learned: The Actions jobs API reported all three statically named public-install
jobs as `skipped`, with empty steps and null `runner_id`/`runner_name`. This is
direct evidence that the documentation PR did not reserve platform runners;
queued or cancelled jobs would not satisfy that criterion.

### Beta push and no-release planning

What: Beta push [52426576765](https://github.com/getmatedev/mate/actions/runs/52426576765)
repeated the lightweight route at `d85304243aa23f91c60850355d4b2b7af3575ac5`.
Dispatcher [52426638555](https://github.com/getmatedev/mate/actions/runs/52426638555)
then started native-beta [Release run 52426678665](https://github.com/getmatedev/mate/actions/runs/52426678665).

Why: The live chain must prove that accepted tested heads still undergo commit
analysis before any artifact builder receives a runner.

Where: Tests passed with a 12-second lightweight core and three unassigned/skipped
platform jobs. Release preflight ran successfully in 21 seconds. Its logs show
identical tested/source SHAs, native beta planning, successful OIDC prerequisites,
configured dry-run analysis, and `No candidate; native/WASM builds are unnecessary`.
The native matrix, WASM builder, and publication job all have `skipped` conclusions,
empty steps, and null runner identifiers. The newest prerelease/tag remains
`v0.9.0-beta.5` at `662398a0ce5079ae867fbb08b25a95041ed67345`; latest remains `v0.8.0`.

Learned: The skipped native matrix appears as a single unexpanded
`Build ${{ matrix.target }} binary` job. This is expected because its job-level
condition rejects a no-release plan before matrix expansion. Preflight itself
must execute analysis; a skipped preflight would not establish this result.

### Main promotion

What: [PR #138](https://github.com/getmatedev/mate/pull/138) promoted tested beta
`2b300097142b79114ebf71d65143898276c91a65` into main as
`258be8c47baf6e481847e9d191b2a50fc07505e5` on 2026-12-29.

Why: The workflow implementation must reach the default branch after live routing
and planning evidence, while preserving strict freshness and the beta-source guard.

Where: [Main Merge Guard 52427496583](https://github.com/getmatedev/mate/actions/runs/52427496583)
and [full Tests 52427496540](https://github.com/getmatedev/mate/actions/runs/52427496540)
passed before the exact-head merge. The classifier selected full validation; core
took 3m44s, Darwin 30s, Linux 39s, and Windows 52s. Evidence PR #137 also synchronized
the previous main merge history without adding runtime changes.

Post-main [Tests 52428150421](https://github.com/getmatedev/mate/actions/runs/52428150421)
passed full classification and all jobs at `258be8c`: core 4m20s, Darwin 29s, Linux
33s, and Windows 59s. The five app-bound required checks, strict freshness, admin
enforcement, zero required approvals, and main/beta deletion/force-push protections
were verified intact. [#134 was closed](https://github.com/getmatedev/mate/issues/134#issuecomment-8171046569)
on 2026-12-29 after all acceptance and main-rollout criteria were verified.

The earlier beta integration run `52424069218` exhausted ARM64 runner acquisition
in two attempts before executing Darwin steps; its core/Linux/Windows jobs passed.
It was not counted as successful full validation. Both the subsequent promotion
and post-main runs actually executed and passed all three platform targets.

Learned: A promotion can show both successful lightweight beta-push checks and
full pull-request checks for the same head. Confirm the pull-request run's event,
source, and full classification before merging; the earlier push checks alone do
not prove that the main comparison was fully validated.

Related: [[features/010-ci-efficiency/checklist]], [[docs/release/public-alpha]], [[docs/release/stable-publication]].
