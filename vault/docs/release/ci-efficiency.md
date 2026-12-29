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

What: Native-beta preflight computes a release plan through the configured
semantic-release API in dry-run mode before scheduling native/WASM builds.

Why: Head acceptance alone does not establish that commits warrant a release.
Planning with the real configuration avoids duplicating commit-analysis rules.

Where: `scripts/release/plan-release.mjs`, `run-semantic-release.ts`, and
`.github/workflows/release.yml`. Shared version parsing remains in one module.

Learned: Dry-run still runs verification and release-note generation and checks
push permission. The current verification hooks validate context/authentication;
artifact-dependent work stays in prepare/publish. Planning needs full Git history
and dependency installation, but no native/WASM artifacts. Candidates are checked
against the validated source SHA. GitHub identity, beta-only, and OIDC guards apply
before planning exactly as they do before publication.

## Evidence and rollout

- Tracking: [#134](https://github.com/getmatedev/mate/issues/134).
- Eight CI-policy tests pass, including the no-dependency checkout and real git/CLI cases.
- Twenty-eight release tests pass, including configured real dry-run analysis and no publication/tag side effects.
- Artifact packaging smoke passes.
- Live docs-only routing and native-beta preflight observations are post-merge checks;
  they are not claimed as executed by the local fixtures.

Related: [[features/010-ci-efficiency/checklist]], [[docs/release/public-alpha]].
