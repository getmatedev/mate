# Public Alpha Tracking

## Decision

What: The user approved a public-alpha milestone covering `getmatedev/mate`, `getmatedev/website`, and `getmatedev/templates`, with explicit artifact, onboarding, and external-testing requirements.

Why: External installations and real usage should provide evidence for the next project priorities.

Where: [Cross-repository coordinator](https://github.com/getmatedev/mate/issues/102) and the three milestones below. GitHub execution issues are the source of truth for delivery progress.

Learned: Public source access, package availability, native release downloads, starter compatibility, and the deployed playground need separate verification. The website and templates repositories have readiness work beyond changing visibility.

## Milestones

All three are named **Public Alpha — Open Source & External Testing**:

- [Mate](https://github.com/getmatedev/mate/milestone/1)
- [Website](https://github.com/getmatedev/website/milestone/1)
- [Templates](https://github.com/getmatedev/templates/milestone/1)

## Execution Entry Points

- [mate#108](https://github.com/getmatedev/mate/issues/108): public source and contributor onboarding.
- [mate#109](https://github.com/getmatedev/mate/issues/109): compatible public package/native/WASM artifact set.
- [mate#110](https://github.com/getmatedev/mate/issues/110): clean installs and starter workflows across the three advertised targets.
- [mate#107](https://github.com/getmatedev/mate/issues/107): synchronize the CLI bundled starter with canonical template releases.
- [mate#103](https://github.com/getmatedev/mate/issues/103): collect and triage at least three external trial reports.
- [website#16](https://github.com/getmatedev/website/issues/16): public source and installation-first documentation.
- [website#17](https://github.com/getmatedev/website/issues/17): hosted playground and runtime-version alignment.
- [templates#2](https://github.com/getmatedev/templates/issues/2): license, default/release branch, and public-source readiness.
- [templates#3](https://github.com/getmatedev/templates/issues/3): versioned starter archive, checksum, and compatibility manifest.

Existing [mate#23](https://github.com/getmatedev/mate/issues/23) and [mate#65](https://github.com/getmatedev/mate/issues/65) were associated with the Mate milestone and received coordinator backlinks. Their original issue descriptions were preserved.

## Agreed Contracts

- `getmatedev/templates/templates/default` is the intended canonical starter source. The first public CLI ships a versioned copy with automated drift checks.
- Release evidence must cover `darwin-arm64`, `linux-x64-gnu`, and `win32-x64-msvc`, using public artifacts and clean environments.
- The coordinator defines six npm packages, native archives and checksums, browser JS/WASM assets, starter artifacts, website/playground delivery, and contributor documentation.
- The user selected MIT for the templates repository and starter code on 2026-12-22. `templates#2` tracks adding the license and carrying it into distributed/generated starters.
- The implemented release configuration maps `beta` to prerelease versions and the npm `beta` tag, and `main` to stable versions and `latest`. The public-alpha product stage uses that experimental channel. GitHub branch settings and live publication evidence remain tracked in #65 and the execution checklist.
- Starter distribution now records the canonical commit and file digests; CI compares the bundled copy with that revision. Template archives are generated from committed source to exclude local dependency installations and build output. See the implementation checklist for commit/test evidence and remaining verification.

## Verification Snapshot

The tracking setup was verified on 2026-12-22:

- Three open milestones link to the coordinator.
- Ten new issues exist: one coordinator and nine execution issues.
- Two existing issues were added, giving milestone totals of eight issues in Mate, two in Website, and two in Templates.
- New execution issues contain acceptance checklists and coordinator backlinks.
- Execution issues remain open; repository opening, release publication, and external testing are work tracked by this plan.

## Implementation Entry Point

- Checklist: [[features/009-public-alpha/checklist]].
- Working branch in each repository: `feature/public-alpha`.
- The templates branch starts from the existing `feature/templates-monorepo-release-e2e` work; review that history when preparing its integration.
- The user authorized commits, pushes, PRs, and merges after successful validation for this implementation.

Related: [[docs/memory/README]], [[docs/mate-private-release-temporary-workaround]], [[features/009-public-alpha/checklist]]
