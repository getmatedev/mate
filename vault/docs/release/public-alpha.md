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

## Initial Tracking Snapshot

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
- On 2026-12-23, the user authorized a global-agent-rule exception for builds
  required by this public-alpha plan, including native/WASM regeneration,
  production previews, and mandatory validation gates. The exception was saved
  in `~/.config/opencode/AGENTS.md` and is authorized in the active instructions
  for this execution. Regeneration and the required validation gates can proceed.

## Public Source Access

- `getmatedev/mate` is now public with Apache-2.0 licensing.
- `getmatedev/website` is now public with MIT licensing.
- Anonymous HTTP retrieval of both default-branch READMEs and the existing Mate
  `v0.8.0` release checksum asset succeeded after the visibility changes.
- Shallow, no-checkout clones of both repositories succeeded from an isolated
  environment with Git credential configuration and interactive prompts disabled.
- `getmatedev/templates` is now public with MIT licensing, integrated through
  [PR #4](https://github.com/getmatedev/templates/pull/4) after its manifest-validation
  CI check passed. An anonymous full checkout and license retrieval succeeded.
- The CLI starter provenance now references the public licensing merge commit
  `00b99dabd81d10e6246f1e2bea22a6dab0bab8fc`, rather than an unpublished local commit.
- Public source access is separate from corrected runtime publication: the
  compiler `0.8.0` package was found missing its API/CLI entrypoints, and #23 is
  still reproducible with its unchanged WASM.

## Runtime Findings

- Fresh runtime package assembly and packed-entrypoint validation are implemented
  in `scripts/release/runtime-package.ts`; native binaries for all supported
  targets are required before publication. See [[docs/release/runtime-distribution]].
- Playground preview identifiers now include a sequence number and ignore stale
  edit results; this prevents duplicate custom-element registration during rapid edits.
- Nested interpolation now passes Rust, Jest, and Chromium Storybook checks after
  native/WASM regeneration. Corrected package publication is pending; see
  [[docs/language/mate-spec/known-gaps]].
- Latest browser verification passed all six website checks against production
  output using regenerated compiler/playground dist aliases. An isolated starter
  installed six locally packed runtime candidates, built production output, and
  passed the nested-counter interaction. Those results are candidate evidence,
  not proof that the unchanged npm package or deployed website is fixed.

Related: [[docs/memory/README]], [[docs/mate-private-release-temporary-workaround]], [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]], [[docs/language/mate-spec/known-gaps]]

## Dependency Resolution During Validation

What: Candidate starter installs need overrides for all related Mate tarballs;
browser installation must run from the `tests` workspace that owns Playwright.

Why: Direct candidate dependencies alone allowed transitive registry compiler
`0.8.0` to re-enter the starter and fail on its missing API entrypoint. PR #111
run `51395473095` installed Chromium revision 1260 from a root-level `bunx`,
while the locked Storybook runner required revision 1223 through Playwright 1.60.0.

Where: `templates/tests/e2e/default-counter.spec.js` and
`.github/workflows/tests.yml` (`working-directory: tests`).

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Linux Runner and Publication Environment

What: Linux test/release runners use Ubuntu 24.04, and the semantic-release step
receives `NODE_AUTH_TOKEN` as well as `NPM_TOKEN` from the existing publication secret.

Why: After correcting Playwright resolution, run `51397791130` failed because
`ubuntu-latest` selected Ubuntu 26.04, unsupported by locked Playwright 1.60.0.
Pinning the runner also keeps the Linux release build on the validation OS.
The npm configuration generated by setup-node reads `NODE_AUTH_TOKEN`; setting
it only on earlier authentication steps does not authenticate later publish hooks.

Where: `.github/workflows/tests.yml`, `.github/workflows/release.yml`, and
the templates repository's `.github/workflows/template-compat.yml`. The website
uses the same locked Playwright version and now pins its CI runner as well.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Beta Integration and Publication Blocker

What: [PR #111](https://github.com/getmatedev/mate/pull/111) merged into `beta` at
`bb52dd3b91f86a5e357b647b8159cbc9c518d83b` after all PR checks passed. The
[post-merge Tests run](https://github.com/getmatedev/mate/actions/runs/51399988666)
also passed. The first manually dispatched beta release stopped in credential
preflight: [run 51401013878](https://github.com/getmatedev/mate/actions/runs/51401013878)
returned `E401` / `401 Unauthorized` for `https://registry.npmjs.org/-/whoami`.

Why: npm rejected the repository `NPM_TOKEN` used by that run. Build and
publication jobs were skipped, so this attempt produced no corrected public artifacts.
The maintainer has since replaced the secret; GitHub reports its update at
`2026-12-23T20:03:36Z`. The replacement passed authentication in run `51427564461`;
the subsequent publish failure and recovery state are recorded below.
The original token's precise expiry/revocation cause is unknown.

Where: Repository Actions secret `NPM_TOKEN`; `.github/workflows/release.yml`.

Next: After credential replacement, rerun the beta release from the verified ref,
verify all six public packages/native assets, then select those exact versions for
the website and template compatibility workflow. Finish public-artifact platform
testing, branch protections, starter publication, deployment, and external trials.

Published handoff: [coordinator update](https://github.com/getmatedev/mate/issues/102#issuecomment-8003219192)
and [artifact issue update](https://github.com/getmatedev/mate/issues/109#issuecomment-8003220052).

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Beta Publish Requires Interactive 2FA

What: [Release run 51427564461](https://github.com/getmatedev/mate/actions/runs/51427564461)
passed npm authentication, all three native builds, WASM assembly, and packed-file
validation. Publishing the first package, `@getmate/compiler@0.9.0-beta.1`, failed
with `EOTP`: npm required a one-time password. That version returned HTTP 404 from
the public registry after the failure.

Why: A valid identity token is not sufficient evidence of unattended publication
authorization. The token's 2FA-bypass setting and package publishing policy need
maintainer verification; their actual settings have not been inspected.

Where: `.github/workflows/release.yml`, `scripts/release/publish-packages.ts`, and
the npm token/package settings.

Learned: semantic-release already pushed commit
`22dd4def198d236bcd0186a7ea3813ba71012ee2` and tag `v0.9.0-beta.1` before npm
publication failed. There is no corresponding published GitHub release. Preserve
that history and use a subsequent beta after a tested corrective commit and
publication authorization are ready; do not treat the tag as release evidence.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Capture Verification Exit Status

What: Removed the unconditional successful process exit from the capture verifier
and added a real subprocess regression covering comparison failure, early capture
failure, successful execution, and server cleanup.

Why: `process.exit(0)` in `finally` overrode `process.exitCode = 1`, hiding failures
from CI. The new regression failed before the correction and passed afterward.

Where: `packages/highlighter/scripts/verify-captures.js`, its colocated test, and
`.github/workflows/tests.yml`; implementation commit `568606a`.

Integration: [PR #113](https://github.com/getmatedev/mate/pull/113) merged into beta
as `0e874b87208c4016e4115182482be2ae46ede7ae` after
[CI run 51429318916](https://github.com/getmatedev/mate/actions/runs/51429318916)
passed, including the new highlighter regression and real capture comparison.

Learned: Both highlighter tests pass, and the actual Node/browser comparison
matches all 26 captures. CI now explicitly runs the highlighter unit suite before
the real capture comparison.

Related: [[features/009-public-alpha/checklist]], [[memory/inbox#2026-12-23 - Capture verifier exit-status follow-up]].

## Trusted Publishing Follow-up

What: Created [mate#112](https://github.com/getmatedev/mate/issues/112),
`ci(release): migrate npm publishing to Trusted Publishing (OIDC)`, with the
`enhancement` label and Public Alpha milestone, referencing #102, #65, and #109.

Why: The user requested durable tracking of the migration ahead of npm's announced
January 2027 revocation of tokens allowing direct publishing without 2FA.

Where: `.github/workflows/release.yml`, `.releaserc.json`, package metadata, and
the six npm package Trusted Publisher settings. The issue records acceptance
criteria for OIDC publication, provenance, trigger/channel verification, and
removing obsolete tokens only after successful validation.

Learned: `npm whoami` does not validate Trusted Publishing permissions; both existing
token-dependent gates must be replaced as part of the migration.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].
