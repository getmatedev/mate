# Public Alpha Tracking

Post-alpha stable/latest activation is tracked in [[docs/release/stable-publication]]
and [[features/011-stable-publication/checklist]]. The beta-only decisions below
describe the alpha rollout; #129 owns the subsequent publication-policy change.

## Decision

What: The user approved a public-alpha milestone covering `getmatedev/mate`, `getmatedev/website`, and `getmatedev/templates`, with explicit artifact, onboarding, and validation requirements. On 2026-12-28, the maintainer replaced the external-participant requirement with internal maintainer/agent validation.

Why: Clean public-artifact installations and real application/browser workflows provide evidence for release readiness and the next project priorities.

Where: [Cross-repository coordinator](https://github.com/getmatedev/mate/issues/102) and the three milestones below. GitHub execution issues are the source of truth for delivery progress.

Learned: Public source access, package availability, native release downloads, starter compatibility, and the deployed playground need separate verification. The website and templates repositories have readiness work beyond changing visibility.

## Internal Validation Scope

The follow-up CI efficiency work is tracked separately in
[[docs/release/ci-efficiency]] and [[features/010-ci-efficiency/checklist]].

What: F7 is completed through internal maintainer/agent testing and CI evidence.
The earlier requirement for three independent external testers is superseded by
the maintainer's explicit 2026-12-28 decision.

Why: The maintainer wants the project team and agent to exercise the alpha directly.
Required evidence covers the exact public package/starter versions, clean
installation and create/dev/HMR/build/preview on all advertised targets, the
deployed website/playground, the nested-counter regression, and triage of findings.

Where: Issue #103, coordinator #102, `docs/public-alpha-testing.md`, and
[[features/009-public-alpha/checklist]]. Results identify internal local execution
or hosted CI as their source. Earlier external invitations remain historical records.

Related: [[docs/release/internal-alpha-validation]], [[docs/release/runtime-distribution]], [[features/009-public-alpha/checklist]].

## Milestones

All three are now named **Public Alpha — Open Source & Internal Validation**.
They retain their original milestone IDs; the earlier name was
**Public Alpha — Open Source & External Testing**.

- [Mate](https://github.com/getmatedev/mate/milestone/1)
- [Website](https://github.com/getmatedev/website/milestone/1)
- [Templates](https://github.com/getmatedev/templates/milestone/1)

## Execution Entry Points

- [mate#108](https://github.com/getmatedev/mate/issues/108): public source and contributor onboarding.
- [mate#109](https://github.com/getmatedev/mate/issues/109): compatible public package/native/WASM artifact set.
- [mate#110](https://github.com/getmatedev/mate/issues/110): clean installs and starter workflows across the three advertised targets.
- [mate#107](https://github.com/getmatedev/mate/issues/107): synchronize the CLI bundled starter with canonical template releases.
- [mate#103](https://github.com/getmatedev/mate/issues/103): execute internal alpha validation, record evidence, and triage findings.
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
  native/WASM regeneration. Public package `0.9.0-beta.2` also passes the standalone
  starter production build/preview and nested-counter interaction; see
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

## Public Installation Matrix

What: Added an isolated consumer harness to the existing Tests workflow for Darwin
ARM64, Ubuntu x64 GNU, and Windows x64 MSVC, with exact-version selection and
JSON/JUnit evidence for each target.

Why: Source-workspace tests and artifact downloads do not establish that a public
installation can execute native tools and complete create/dev/HMR/build/preview.

Where: `tests/public-install/`, `scripts/release/run-public-install.ts`, and
`.github/workflows/tests.yml`. Run `MATE_VERSION=0.9.0-beta.2 bun run test:public-install`.

Learned: The harness installs its test runner outside the monorepo and uses a
separate consumer home/cache/configuration with npm/GitHub credentials omitted.
It checks dependency paths stay within that consumer, executes native compilation
and parsing, and verifies the exact #23 fixture plus HMR without a document reload.
Four pure boundary tests passed locally. All three public-install jobs and the
core test job passed in [run 52039679765](https://github.com/getmatedev/mate/actions/runs/52039679765);
PR #114 merged as `4c6c0a0`. Reports confirm native compilation/parsing, isolated
registry installation, CLI create, dev/HMR, build/preview, and the #23 interaction.
Windows initially used the `RUNNER~1` temporary-path alias and Vite's dev client
returned 404. Using `RUNNER_TEMP` fixed the harness path; `realpathSync` alone did
not expand that alias. Explicit hidden-file inclusion preserves the generated CI
reports under `.release-validation/`.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Website Deployment Integration

What: The user confirmed Dokploy automatically deploys `getmate.dev` when changes
merge into the website repository's `main` branch.

Why: Website integration should use its existing build/E2E checks before merge,
then verify the public site after Dokploy deploys that commit.

Where: Website `.github/workflows/ci.yml`, `Dockerfile`, and the existing Dokploy
repository integration. The Dokploy configuration itself was described by the user.

Related: [[features/009-public-alpha/checklist]], [[docs/release/public-alpha#Website Release Protection Conflict]].

## Website Runtime and Docker Validation

What: The website uses the published 0.9.0-beta.3 runtime set and a Node.js 22 /
Bun 1.3.13 deployment image with a frozen lockfile. CI exercises both Astro preview
and Docker.

Why: Dokploy deploys the Docker image, so successful Astro preview tests alone
were insufficient. Container tests exposed Nginx directory redirects that dropped
the external port; relative redirects now preserve the client's origin, including
HTTPS at the reverse proxy. The browser regression also checks origin and query
preservation.

Where: Website `package.json`, `bun.lock`, `Dockerfile`, `nginx.conf`, CI, the
getting-started page, and browser tests. The guide pins the installed CLI version
explicitly so a later beta does not silently change the selected artifact set.

Learned: All six browser checks passed against both the normal production preview
and the built deployment container after the redirect correction. Website PR #18
merged as `4e98166e90b888105d6153723a09ba4e55e23649` after CI run `52046782185`
passed. Post-merge CI `52047669977` also passed. On 2026-12-27, the public site
reported Mate 0.9.0-beta.2 and all six checks passed with
`PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e` (8.3 seconds).
The production checks cover the displayed version, home counter, playground
loading/editing, nested-counter reactivity, redirect origin/query preservation,
and installation/reporting documentation. Deployment succeeded independently
of the release-commit failure recorded below.
Website issues #16 and #17 are closed; initial evidence is linked in the
[coordinator](https://github.com/getmatedev/mate/issues/102#issuecomment-8110477442).

OIDC beta follow-up: Website `da6ba1b` / PR #21 merged as `26edbdb` after CI
`52057969138` passed. Post-merge CI `52058264188` and release `52058264195` passed,
publishing website v1.2.1. Its public deployment now displays Mate 0.9.0-beta.3;
all six production browser checks passed in 6.5 seconds. The guide and lockfile
select the same verified runtime and CLI containing starter 0.1.1.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Website Release Protection Conflict

What: The website's post-merge Release run `52047669929` failed when
`@semantic-release/git` tried to push its generated version/changelog commit to
protected main. GitHub returned `GH006: Changes must be made through a pull request`.

Why: The existing release configuration writes directly to the release branch,
while the branch policy requires changes through PRs. Authentication succeeded;
the failure was authorization to update the branch, before a release was published.

Where: Website `package.json`, `.github/workflows/release.yml`, and main branch
protection. The failed attempt calculated 1.2.0 but created no corresponding tag.
[Website #19](https://github.com/getmatedev/website/issues/19) tracks the correction.
The user approved tag/GitHub release-only publication on 2026-12-27. Website
releases will derive versions from Git tags and publish their notes on GitHub;
the private manifest uses a fixed `0.0.0-development` placeholder and the existing
changelog becomes historical. Removing the git/changelog/npm release plugins
preserves main's PR requirement and the existing built-in-token workflow.

Resolution: Website commit `9936ca8` merged through PR #20 as
`6a8f00a9708a427b78a9066d37a297b6bb08a696` after PR CI `52051461385` passed both
Astro and Docker browser suites. Post-merge CI `52051688064` also passed.
[Release run 52051688026](https://github.com/getmatedev/website/actions/runs/52051688026)
published [v1.2.0](https://github.com/getmatedev/website/releases/tag/v1.2.0), verified
anonymously. Both main and the tag still point to the merge commit, and the branch
still requires PRs with force pushes/deletion disabled. The actual release logs
load only analyzer/notes/GitHub plugins and publish the tag and notes successfully.

Production verification: All six checks passed in 5.3 seconds using
`PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e`. The site's
Last-Modified advanced to `2026-12-27T03:38:43Z` after the merge. The Mate runtime
remains 0.9.0-beta.2, independently of website release 1.2.0.

Website #19 and its Public Alpha milestone are closed after verifying every
acceptance criterion and zero open milestone issues. Evidence is linked in the
[coordinator](https://github.com/getmatedev/mate/issues/102#issuecomment-8111076602).

Related: [[features/009-public-alpha/checklist]], [[docs/release/public-alpha#Website Deployment Integration]].

## Canonical Starter Beta Compatibility

What: Starter 0.1.1 declares `>=0.9.0-beta.2 <1.0.0`, records
`testedMateVersion: 0.9.0-beta.2`, validates requested versions before testing or
packaging, and includes that tested version in the release manifest.

Why: The previous stable-only range did not admit the verified beta. A regression
test reproduced that mismatch before the manifest correction. CI also exposed an
old lockfile entry for a removed `@getmate/mate@^0.7.0` scaffold dependency; the
lockfile was synchronized and frozen installation now passes.

Where: `getmatedev/templates` commits `6914b58` and `e0e893e`, PR #5 merged into the
bootstrap branch, and PR #1 merged into main as `95d69af`. The default branch is
now main, matching the release configuration. Four tests and public browser
compatibility passed. Repository release `v1.0.0` published starter `0.1.1` in
run `52040945929`; anonymous archive/checksum/metadata verification and browser
build/preview of the downloaded archive passed. CLI source sync `d1210fd` uses the
manifest's exact revision and passes all 40 CLI tests. Public CLI 0.9.0-beta.3 now
ships that snapshot: all ten downloaded starter-file digests match its canonical
provenance, and the injected Mate dependency is `^0.9.0-beta.3`. Public
create/dev/HMR/build/preview checks passed on all three targets in run `52056841072`.
The templates Public Alpha milestone is closed; Mate #107's publication criteria
are now verified as well; #107 is closed.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## OIDC Publication Preparation

Rollout decision (2026-12-27): The maintainer delegated the channel choice and
accepted the recommended beta-only policy during public alpha. Main will host
the updated source and workflow, while stable/latest publication stays disabled
until an explicit later policy change. Workflow, readiness, and publisher guards
are implemented in `27c4d2f` and merged through PR #119 as `2737ba3`; all 19 release
tests, artifact smoke, mandatory local gates, and PR CI passed. Promotion PR #120
merged as `455a8d0c60f90e3e36591c1543e325a43908fe97` after both Tests runs and the
main-source guard passed. Main dispatch `52081033619` with dry_run=false skipped
all publication/build jobs; latest remains 0.8.0. The automatic-path correction
and verified beta.5 publication are recorded below.

Permanent-branch preservation: GitHub's repository setting automatically deletes
merged head branches. Beta now has a basic protection rule blocking deletion and
force pushes, with no PR/check restriction on its normal release-version commits.
This preserves the permanent publication branch during beta-to-main promotion.

Source-identity finding: GitHub's workflow_run event and its OIDC certificate
identify the default branch. The initial environment-mapping implementation passed
local tests but was rejected by npm's certificate/provenance consistency check.
The corrected design dispatches a native beta workflow with the tested SHA and
preserves every GitHub identity variable. The publisher verifies the native
beta context and actual checkout; the dispatcher and publisher both reject stale
source selections. Stable/main publication remains blocked before package I/O.

Live validation correction: Automatic run `52082772421` reached npm publication
but the registry correctly rejected its provenance with E422. The workflow_run
certificate identifies main/source `455a8d0`, whereas the rewritten environment
claimed beta/source `e4594ca`. Environment rewriting cannot change that signed
identity. This approach was replaced with a native beta workflow_dispatch
invocation from the automatic dispatcher, carrying and validating the tested SHA;
reserved GitHub identity variables are never rewritten by the corrected runner.

The attempt pushed preparation commit/tag `97c12c1` / `v0.9.0-beta.4`, but compiler
beta.4 returns registry 404 and no GitHub release exists. Preserve this history.
Release was temporarily disabled during recovery, then re-enabled after PR #123
installed the native-context correction on main. No provenance validation was
disabled and no fallback npm token was used; the subsequent beta.5 release passed.

Correction tests: four regressions failed against the prior implementation.
All 22 release tests and artifact smoke now pass, covering native-identity
preservation/rejection and tested-head races. The dispatcher has only GitHub
actions:write and contents:read; native publisher jobs retain their normal OIDC
permission. GitHub documents workflow_dispatch as supported with GITHUB_TOKEN.

Runner follow-up: PR #122's macos-latest job was cancelled after 15 minutes without
acquiring a hosted runner, and its retry also failed acquisition. Tests and native
builds now pin GitHub's supported macos-15 ARM64 image. Complete Darwin checks and
the architecture assertion passed in run `52089938531` and the promotion checks;
the native beta.5 build also passed on that image.

Automatic recovery: `cf44af3` and `adac126` merged through #122 as `576a977`, then
#123 promoted the same source to main as `86d2e24`. Release was re-enabled. The
successful current beta push Tests rerun triggered dispatcher
[52094500272](https://github.com/getmatedev/mate/actions/runs/52094500272), which
created native beta publisher [52094514710](https://github.com/getmatedev/mate/actions/runs/52094514710)
using the built-in GitHub token. GitHub records its actor as github-actions[bot].
The native run published all six packages as 0.9.0-beta.5; tag/preparation commit
is `662398a0ce5079ae867fbb08b25a95041ed67345`, and source commit is
`576a977ab9d68efade6a55a5b320a032e0dd5ca1`.

Verification: all six public tarballs passed SRI, entrypoint and binary-alias checks,
exact dependency alignment, and starter 0.1.1 digest checks. Six native archives
matched checksums. npm 11.21.0 audit signatures returned no invalid/missing signatures;
all six verified provenance bundles match native beta ref/source/run and the tarball
digests. Latest remains 0.8.0. A local isolated Darwin beta.5 create/dev/HMR/build/preview
run passed in 11.5 seconds. CI matrix `52095892781` is fully green after the Darwin
retry. Downloaded reports confirm beta.5, starter 0.1.1 from `95d69af`, both native
tools, isolated npm installation, dev/HMR without reload, and build/preview on all
three targets. The reports identify Darwin 24.6.0 ARM64, Linux x64 GNU, and Windows
10.0.26100 x64 MSVC, using Bun 1.3.13. Main post-promotion Tests `52094378902` is also
fully green after its targeted Darwin retry. Earlier Darwin attempts were cancelled
before executing steps; GitHub reported macOS ARM64 capacity constraints.

What: Prepared OIDC-only npm publication with npm 11.21.0, matching repository
metadata, automatic provenance, and a tested readiness check replacing both
`npm whoami` gates. Legacy npm-token environment variables are rejected.

Why: The public-alpha release needs a durable publishing path before the announced
January 2027 token revocation. Readiness checks validate the runner/toolchain;
only an actual npm publish verifies the registered package trust bindings.

Where: `.github/workflows/release.yml`, `.releaserc.json`, publisher-environment
helpers/tests under `scripts/release/`, package metadata, and `docs/releasing.md`.
PR #115 merged into beta as `e4a3ff7aa867ee992334cb799d9f397a7fa72afd` after
all four checks in run `52046105127` passed. Manual dry run
[52048545010](https://github.com/getmatedev/mate/actions/runs/52048545010) passed
all three native builds, WASM assembly, and semantic-release with Node v22.23.5 and
npm 11.21.0. That dry run calculated 0.9.0-beta.3 and skipped prepare/tag/publish.
The subsequent real publication and provenance verification are recorded below.

The merge tree was verified identical to the green PR head. Post-merge Tests
`52047669667` passed all four jobs after retrying Darwin. Its first attempt was
cancelled after 15 minutes without acquiring a hosted runner; GitHub's annotation
reported macOS ARM64 capacity constraints. The retry passed the complete public
installation workflow. The separate Darwin native release build also passed.

Package setup: The maintainer authenticated in the connected npm browser and
completed separate 2FA confirmations for all six packages: `@getmate/mate`,
`@getmate/compiler`, `@getmate/tree-sitter-mate`, `@getmate/highlighter`,
`@getmate/playground`, and `@getmate/vite-plugin`. All six connections are saved
for GitHub Actions repository `getmatedev/mate`,
workflow `release.yml`, with an empty environment and direct `npm publish` allowed.
The label is `Mate release workflow`; dist-tag management was not granted.
After real publication, all six npm settings pages report **Valid**, with the
expected repository/workflow and direct-publish permission. The initial deadline
of `2026-12-29T04:05:00Z` was met by the successful 2026-12-27 publication.

Credential retirement completed: after automatic beta.5 publication and
artifact/provenance verification, the repository Actions secret NPM_TOKEN was
deleted and its absence verified. Both supported branch workflows omit legacy
npm credentials. The maintainer completed the account-side 2FA confirmation to
revoke `mate-github-release`; npm displayed `deleted 1 token` and zero remaining
tokens. A fresh repository Actions-secret query also returned an empty list.

Main now requires PRs, five GitHub Actions checks (main-source guard plus the four
Tests jobs), strict freshness, and administrator enforcement. Force pushes and
deletion are disabled. The maintainer explicitly chose zero required human
approvals; the earlier independent-reviewer prerequisite in #65 is removed.
Beta's minimal protection permits its CI version commits.
The enhanced contributor guide, issue template, and alpha README are anonymously
accessible from main after promotion.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Required Review Policy

What: On 2026-12-27, the maintainer declined a required reviewer. Main uses zero
required human approvals as the approved policy, rather than waiting to appoint
another collaborator.

Why: The maintainer chose PR-based integration with mandatory CI as the merge
requirements for this project.

Where: `docs/releasing.md`, issue #65, and GitHub main-branch protection. A live
query verified `required_approving_review_count: 0`, code-owner review and
last-push approval disabled, all five required GitHub Actions checks, strict
freshness, administrator enforcement, and blocked force pushes/deletion.

The earlier stable/main publication criterion remains future work under the
approved beta-only alpha policy. It is preserved in post-alpha
[#129](https://github.com/getmatedev/mate/issues/129), outside the alpha milestone.

Related: [[features/009-public-alpha/checklist]].

## Public OIDC Beta 0.9.0-beta.3 Verification

What: [Release run 52055946843](https://github.com/getmatedev/mate/actions/runs/52055946843)
published all six packages as 0.9.0-beta.3 using OIDC with no npm publishing-token
environment variables. All `beta` tags resolve to that version; `latest` remains
0.8.0. The [GitHub prerelease](https://github.com/getmatedev/mate/releases/tag/v0.9.0-beta.3)
contains six native archives, checksums, and the starter-aware inventory.

Why: Saved publisher configuration and a dry run did not prove authorization,
public artifact availability, or provenance. This validates the real publication.

Where: Tested source `c2d75bdc3f6e84994d170676370df4bb7b3c1755`; release-preparation
commit/tag `cc0c3bd9871e671dd7e4633d4e236280f41291bc`; the exact
[inventory](https://github.com/getmatedev/mate/releases/download/v0.9.0-beta.3/release-inventory.json).

Verification:

- Anonymous downloads of all six npm tarballs passed integrity, entrypoint,
  bundled-target, repository metadata, and exact internal-dependency checks.
- All six native archives matched their published SHA-256 checksums.
- The public CLI contains starter 0.1.1 from canonical revision `95d69af`; all ten
  normalized file digests and the injected beta.3 dependency match.
- An isolated consumer ran npm 11.21.0 `audit signatures --json --include-attestations`
  successfully: no invalid or missing signatures. All six Mate provenance bundles
  match their tarball digests, source commit, `.github/workflows/release.yml`, beta
  ref, GitHub-hosted builder, and run `52055946843/attempts/1`.
- [Matrix run 52056841072](https://github.com/getmatedev/mate/actions/runs/52056841072)
  passed all four jobs. Downloaded reports confirm native execution and public
  create/dev/HMR/build/preview using starter 0.1.1 on Darwin 25.6.0 ARM64,
  Ubuntu 24.04 x64 GNU, and Windows 10.0.26100 x64 MSVC, all with Bun 1.3.13.
  An additional isolated local Darwin run passed in 10.1 seconds.

Learned: npm initially needed about a minute to expose accepted publications.
Attestations correctly reference the tested workflow source commit, while the
release tag references semantic-release's later version-preparation commit.
At this checkpoint, main promotion, automatic release validation, and final
legacy-token retirement remained tracked in #65/#112. The later automatic beta.5
verification and completed account-side revocation are recorded above.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Alpha Onboarding Version Pin

What: Updated the root README's create/install commands to the verified
0.9.0-beta.3 package set and linked the trial guide directly to the deployed
version-pinned installation page.

Why: The README still selected 0.8.0 despite the repaired public beta and deployed
website, sending readers to the known incomplete runtime. Exact installation
keeps the generated project's dependency aligned with the CLI used to create it.

Where: `README.md`, `docs/public-alpha-testing.md`, and the deployed getting-started
page. The selected version is backed by the three-target public-install matrix.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Linux Runner and Publication Environment

What: Linux test/release runners use Ubuntu 24.04. Before the OIDC migration, the
semantic-release step received both `NODE_AUTH_TOKEN` and `NPM_TOKEN` from the
publication secret. PR #115 removed that token-based publication configuration.

Why: After correcting Playwright resolution, run `51397791130` failed because
`ubuntu-latest` selected Ubuntu 26.04, unsupported by locked Playwright 1.60.0.
Pinning the runner also keeps the Linux release build on the validation OS.
The npm configuration generated by setup-node reads `NODE_AUTH_TOKEN`; setting
it only on earlier authentication steps does not authenticate later publish hooks.

Where: `.github/workflows/tests.yml`, `.github/workflows/release.yml`, and
the templates repository's `.github/workflows/template-compat.yml`. The website
uses the same locked Playwright version and now pins its CI runner as well.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Beta Integration and Initial Authentication Failure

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

Resolution: A subsequent credential update and release retry succeeded on
2026-12-27. See the public beta verification below for the exact published set.

Published handoff: [coordinator update](https://github.com/getmatedev/mate/issues/102#issuecomment-8003219192)
and [artifact issue update](https://github.com/getmatedev/mate/issues/109#issuecomment-8003220052).

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Historical Beta Publication 2FA Failure

What: [Release run 51427564461](https://github.com/getmatedev/mate/actions/runs/51427564461)
passed npm authentication, all three native builds, WASM assembly, and packed-file
validation. Publishing the first package, `@getmate/compiler@0.9.0-beta.1`, failed
with `EOTP`: npm required a one-time password. That version returned HTTP 404 from
the public registry after the failure.

Why: A valid identity token was not sufficient evidence of unattended publication
authorization. The token/package settings were not inspected directly; successful
publication was subsequently verified after the maintainer updated the credential.

Where: `.github/workflows/release.yml`, `scripts/release/publish-packages.ts`, and
the npm token/package settings.

Learned: semantic-release already pushed commit
`22dd4def198d236bcd0186a7ea3813ba71012ee2` and tag `v0.9.0-beta.1` before npm
publication failed. There is no corresponding published GitHub release. That tag
was preserved; corrected publication completed as `v0.9.0-beta.2`.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]].

## Public Beta 0.9.0-beta.2 Verification

What: [Release run 52032979988](https://github.com/getmatedev/mate/actions/runs/52032979988)
succeeded after the credential update recorded at `2026-12-27T00:40:26Z`.
[v0.9.0-beta.2](https://github.com/getmatedev/mate/releases/tag/v0.9.0-beta.2)
was published from preparation commit `ab98a99e48ac515da77d718cde4bda2de3709baa`.

Why: This resolves the authentication/2FA publication blocker and makes the
corrected runtime available for public-alpha installation and website integration.

Where: All six npm packages use version `0.9.0-beta.2` and tag `beta`; `latest`
remains `0.8.0`. The release contains six native archives, `checksums.txt`, and
[release-inventory.json](https://github.com/getmatedev/mate/releases/download/v0.9.0-beta.2/release-inventory.json).

Verification on 2026-12-27:

- Anonymous downloads of all six npm tarballs succeeded. Tarball integrity,
  declared entrypoints, bundled targets, and exact internal dependency versions
  were checked from the downloaded files.
- Anonymous downloads of all six native archives succeeded and each SHA-256
  matched the published checksum file.
- Darwin ARM64 native `matec --help` and `tree-sitter-mate --help` succeeded.
- In an isolated directory, the public npm CLI reported the expected version,
  created an app, installed its dependencies, and built production output.
  Environment: Node.js `v22.22.0`, Bun `1.3.13`, Darwin ARM64.
- `MATE_VERSION=0.9.0-beta.2 bun run test:compat` in templates passed: clean public
  package installation, production build/preview, and nested-counter `0` to `1`.

Learned: npm accepted all publishes but initially returned 404 while processing
them. Registry availability and actual tarball downloads were verified afterward;
workflow success alone was not used as public-availability evidence.

Published evidence: [coordinator](https://github.com/getmatedev/mate/issues/102#issuecomment-8108036513)
and [artifact tracker](https://github.com/getmatedev/mate/issues/109#issuecomment-8108036942).

Follow-up: The complete three-target installation matrix subsequently passed, as
recorded above. Website deployment and publishing the next CLI with the released
starter snapshot/OIDC remain in progress.

Related: [[features/009-public-alpha/checklist]], [[docs/release/runtime-distribution]], [[docs/language/mate-spec/known-gaps]].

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
