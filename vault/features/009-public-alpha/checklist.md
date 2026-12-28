# 009-public-alpha Checklist

Coordinator: https://github.com/getmatedev/mate/issues/102

## Scope and Decisions

- Execute the public-alpha milestones for `mate`, `website`, and `templates`.
- Retain Apache-2.0 for Mate and MIT for the website.
- The user selected MIT for the templates repository and starter code.
- Use the canonical versioned starter in `getmatedev/templates`, with a synchronized bundled copy in the CLI.
- Verify public artifacts on `darwin-arm64`, `linux-x64-gnu`, and `win32-x64-msvc`.
- Completion includes actual public access, release/deployment evidence, and internal maintainer/agent validation with recorded outcomes and triage. The maintainer superseded the external-participant quota on 2026-12-28.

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
  - Commits: 64e18fd, aa3b0ad.
  - Verified: nine release-policy/runtime-package tests passed and release artifact packaging smoke passed. Branch settings and corrected runtime publication are tracked in F6.
  - Issues: `mate#65`, `mate#109`.
  - Validation: unit tests for release gating/configuration behavior and workflow review.
- [x] F3. Publish the canonical starter contract and implement versioned bundled-copy synchronization.
  - Created: 2026-12-22T17:20:00Z
  - Commits: mate `1aa9597`, `d1210fd`, `cc0c3bd`; templates `cc01d6b`, `ff506d6`, `30cc51f`, `6914b58`, `e0e893e`, `95d69af`.
  - Issues: `templates#3`, `mate#107`.
  - Validation: package/manifest consistency, drift rejection, compatibility metadata, and generated-project behavior.
  - Implemented: committed-source packaging, provenance/digests, CLI synchronization, license propagation, drift checks, and compatibility CI wiring.
  - Verified: template validation and packaging regression passed; all 40 Mate CLI tests passed; canonical-source and injected-version checks passed.
  - Verified candidate: all six runtime packages were packed from the regenerated local workspaces and installed in an isolated starter; production build, preview, and nested-counter interaction passed. Candidate overrides prevent transitive fallback to unchanged npm 0.8.0.
  - Verified public package: `MATE_VERSION=0.9.0-beta.2 bun run test:compat` passed clean registry installation, production build/preview, and nested-counter interaction on Darwin ARM64.
  - Completed: public CLI 0.9.0-beta.3 contains starter 0.1.1; downloaded CLI starter digests, release inventory, and three-platform create/dev/HMR/build/preview passed verification in run `52056841072`.
  - Compatibility test plan: reject the old range for the verified beta, assert the canonical tested version is admitted, check unsupported/invalid versions, and preserve the selected tested version in release metadata before rerunning browser compatibility.
  - Template 0.1.1 compatibility and tested-version metadata passed 4 tests, frozen installation, packaging, and browser CI. PRs #5 and #1 are merged; templates main is now the default/release branch.
  - Published: templates repository release v1.0.0 contains starter 0.1.1. Anonymous downloads, checksum, metadata, extraction, and the downloaded starter's build/preview/counter passed. CLI source sync `d1210fd` matches manifest revision `95d69af`; public CLI beta.3 now includes that exact snapshot with the documented dependency transformation.
- [x] F4. Align website runtime dependencies, displayed versions, examples, and installation guidance.
  - Created: 2026-12-22T17:20:00Z
  - Commits: mate `9160742`, website `4d2a78d`, `1668bb1`, `f50e0a0`, `4637df9`, `4e98166`, `da6ba1b`, `26edbdb`.
  - Issues: `website#16`, `website#17`.
  - Validation: supported example behavior, browser runtime assets, and deployed page/playground smoke checks.
  - Implemented: Matec API migration, installation-first documentation, explicit runtime-version constraints, interactive browser checks, unique preview names, and stale-edit suppression.
  - Verified: two playground unit tests and all six website browser checks passed against production output using regenerated compiler/playground dist aliases. The editing check also asserts no uncaught page errors.
  - Initial implementation: website pinned public 0.9.0-beta.2 without legacy overrides; Docker testing found and fixed origin-losing Nginx redirects. PR #18 merged as `4e98166` after CI `52046782185` passed; post-merge CI `52047669977` also passed.
  - Initial deployment verification: getmate.dev displayed 0.9.0-beta.2 and all 6 public-site tests passed in 8.3s on 2026-12-27, including editor updates, nested-counter interaction, HTTPS origin/query preservation, and installation guidance. The subsequent runtime rollout is recorded below.
  - Current OIDC beta rollout: website PR #21 (`da6ba1b`, merge `26edbdb`) selects public beta.3. PR/post-merge CI passed both browser suites, release `52058264195` published website v1.2.1, and all 6 public-site checks passed in 6.5s. The displayed runtime, guide, and exact dependency graph now match beta.3 and its CLI starter 0.1.1.
- [x] F5. Verify the nested-markup regression and implement clean-install validation across supported targets.
  - Created: 2026-12-22T17:20:00Z
  - Commits: mate `89015a9` (source correction), `8c27870` (regenerated-runtime regression), `5bea67b`, `935085a`, `da634c4` (CI environment corrections), `568606a` (capture failure propagation), `09568fd`, `bd25939`, `ee5e864`, `c8b74df`, `4c6c0a0` (public matrix and integration).
  - Issues: `mate#23`, `mate#110`.
  - Validation: exact original regression and create/dev/build/preview acceptance evidence using published artifacts.
  - Reproduced: the exact #23 markup renders literal `{count}` inside `strong` with unchanged 0.8.0 WASM.
  - Verified locally on 2026-12-23: recursive nested-element/conditional lowering passes all five Cargo tests and the new Jest/Chromium Storybook regression after native/WASM regeneration.
  - Required local gates passed: `CI=1 bun run test:ci` (25 Jest tests, 14 browser stories), grammar/runtime tests (4), and highlighter tests (1). Published-artifact/platform validation remains pending.
  - Inspected: downloaded 0.8.0 binaries identify as Darwin ARM64, Linux x86-64 GNU, and Windows x86-64. The assembled Darwin launcher and real Node WASM API smoke passed; this is not Linux/Windows execution evidence.
  - Public 0.9.0-beta.2 smoke: Darwin native compiler/grammar help succeeded; isolated public npm CLI create/install/build succeeded; standalone starter production preview and nested-counter interaction passed. Complete dev/HMR and Linux/Windows execution evidence remain pending.
  - Capture-verifier test plan: run the real CLI against isolated command fixtures; assert nonzero status on capture/comparison failure, stop after an early failure, and release the server for the next invocation. Then run the actual Node/browser comparison and wire the regression into CI.
  - Public-matrix test plan: pure target/version/checksum/environment boundary tests; isolated registry CLI installation and native archive execution; exact nested-counter dev/HMR/build/preview interactions; uploaded per-target JSON/JUnit evidence. Reuse the existing Tests workflow with Darwin ARM64, Ubuntu x64, and Windows x64 jobs.
  - Local public matrix verification: all 4 pure boundary tests passed, and the complete public 0.9.0-beta.2 Darwin create/dev/HMR/build/preview/native-execution check passed. Linux/Windows CI evidence is pending. Design: [[docs/release/public-alpha#Public Installation Matrix]].
  - Matrix CI run `52037750217`: Linux passed the complete flow. Windows passed native execution and CLI create/install but failed to render the dev counter; browser/server diagnostics are being collected. Artifact upload also needs explicit hidden-directory inclusion for `.release-validation/`.
  - Windows diagnosis from run `52038450380`: the browser trace shows HTTP 404 for Vite's own `/@vite/client`, with consumer paths using the Windows `RUNNER~1` alias. Canonical temporary paths and an explicit dev-client availability assertion are under validation; artifacts now upload correctly.
  - Completed: all three platform jobs and core CI passed in run `52039679765`; PR #114 merged as `4c6c0a0`. Downloaded JSON reports confirm public 0.9.0-beta.2 native execution, CLI create/install, exact nested-counter behavior, dev/HMR without document reload, production build/preview, and no uncaught browser errors. Runner temp directories resolved the Windows harness path issue.

## Publication and Completion

- [x] F6. Integrate validated changes, open the repositories, publish compatible artifacts, and verify public access/deployment.
  - Created: 2026-12-22T17:20:00Z
  - Commits: mate `662398a`, `4fe8302`, `8cae8ac`, `d73dfc8`; templates `95d69af`; website `26edbdb`.
  - Completed: 2026-12-27, under the approved beta-only, bundled-distribution, zero-required-human-approval scope.
  - Closure evidence: #131 merged after promotion Tests `52162064976` passed all four jobs in attempt 4 and source guard `52162064927` passed. The promoted tree matches the tested beta head; post-merge main Tests `52177750424` also passed all four jobs. #65, #109, and #112 are closed. Installer #126 and stable activation #129 remain outside the alpha milestone.
  - Source access completed: all three repositories are public and anonymous clones succeeded.
  - Templates licensing: PR #4 merged after `Validate template manifests` passed; merge commit `00b99da`. Local alpha branch includes that baseline through `280deb4`.
  - Mate integration: PR #111 merged into beta as `bb52dd3`; PR run `51398912715` and post-merge run `51399988666` both passed.
  - Publication completed: run `52032979988` published `v0.9.0-beta.2` (commit `ab98a99`) with all six npm packages on `beta`, six native archives, checksums, and inventory. Anonymous downloads, package entrypoints/targets/dependency alignment, and all native-archive checksums passed verification.
  - Partial release state: `v0.9.0-beta.1` points to semantic-release preparation commit `22dd4de`, but the compiler version returns npm 404 and no GitHub release exists. Preserve the tag/history and use a subsequent beta after correction.
  - Follow-up integration: PR #113 merged into beta as `0e874b8` after CI run `51429318916` passed; the capture-verifier fix and failure-path test are integrated.
  - Follow-up: [mate#112](https://github.com/getmatedev/mate/issues/112) tracks migration to Trusted Publishing with OIDC; decision/context in [[docs/release/public-alpha#Trusted Publishing Follow-up]].
  - OIDC test plan: validate supported Node/npm boundaries, expected GitHub repository/context, required OIDC request fields, and rejection of legacy npm-token fallback. Live publication remains the authorization test after npm Trusted Publisher configuration is confirmed.
  - OIDC setup completed: all six npm Trusted Publishers were saved after individual maintainer 2FA confirmations with getmatedev/mate, release.yml, no environment, and direct npm publish allowed. All six now report Valid after actual publication; no dist-tag management grant was added.
  - OIDC/starter integration: PR #115 merged as `e4a3ff7` after all four checks in run `52046105127` passed; its merge tree is identical to the green head. Post-merge Tests `52047669667` passed all four jobs after retrying Darwin's hosted-runner acquisition failure. GitHub cancelled the first attempt after 15 minutes without executing any steps and reported macOS ARM64 capacity constraints.
  - Dry run completed: `52048545010` passed all three native builds, WASM assembly, and semantic-release with Node v22.23.5/npm 11.21.0; it calculated 0.9.0-beta.3 and skipped prepare/tag/publish.
  - Real OIDC completed: run `52055946843` published beta.3 from source `c2d75bd`, with release-preparation commit `cc0c3bd`. Six public packages, six native archive checksums, starter 0.1.1, and all six signed provenance bundles passed verification. Matrix `52056841072` is fully green on all three targets. See [[docs/release/public-alpha#Public OIDC Beta 0.9.0-beta.3 Verification]].
  - Token retirement completed: automatic beta.5 publication and artifact/provenance checks passed. Repository Actions secret NPM_TOKEN was deleted and absence verified. After maintainer 2FA, npm confirmed `deleted 1 token` and zero remaining tokens, verifying account-side revocation of mate-github-release.
  - Approved rollout decision: keep npm publication beta-only during the public alpha while promoting the source/workflow to main. Stable/latest activation is tracked separately in post-alpha #129 and requires a later explicit maintainer decision.
  - Test plan for this rollout: pure beta-only branch/version boundaries; reject stable publication before filesystem/registry work; map automatic releases to the exact checked-out/tested SHA while preserving the workflow definition identity; live main dispatch must skip publishing; a successful beta push must produce verified OIDC provenance through workflow_run.
  - Initial beta-only implementation: reproduced the old main-acceptance behavior with two failing regressions. All 19 release tests passed, including source-identity boundaries and real publisher rejection before package I/O. Artifact smoke covered current/stale/manual beta heads and rejection of both main triggers. The later live validation exposed the identity issue corrected below.
  - Integration: `27c4d2f` merged into beta through #119 as `2737ba3` after CI `52078752533` passed. Promotion #120 merged as `455a8d0` after all checks passed; beta survived repository auto-deletion through its minimal protection. Main dispatch `52081033619` with dry_run=false skipped all jobs, confirming no stable publication.
  - Automatic validation failed: run `52082772421` received npm E422 because the workflow_run certificate identifies main/455a8d0 while rewritten source metadata claimed beta/e4594ca. Preparation tag beta.4 (`97c12c1`) exists but npm compiler beta.4 is absent and no GitHub release exists. Release was temporarily disabled during correction; tag history and provenance validation were preserved while replacing the flow with native beta workflow_dispatch and a tested-SHA guard.
  - Correction: four regressions reproduced acceptance of rewritten identity/stale dispatches. All 22 release tests and artifact smoke now pass. The main dispatcher uses the supported GitHub workflow_dispatch API, and the native beta publisher validates expected/current/checked-out SHA without changing any GitHub identity field. Publication stayed paused until both branches carried the correction.
  - CI capacity follow-up: PR #122 passed core/Linux/Windows, but macos-latest timed out before acquiring a runner. Tests/builds now pin macos-15 ARM64 while retaining every Darwin check; PR run `52089938531`, the promotion checks, and the beta.5 native build passed on that image.
  - Recovery completed: #122 (`cf44af3`, `adac126`, merge `576a977`) and promotion #123 (`86d2e24`) passed their CI and source guard. Release is active. Dispatcher `52094500272` automatically created native beta run `52094514710`, publishing beta.5 at `662398a` from tested source `576a977`. Public artifacts, all six signed provenance bindings, CLI binary aliases, and starter digests passed verification; latest remains 0.8.0. Hosted beta.5 matrix `52095892781` is fully green; local Darwin passed in 11.5s.
  - Hosted CI completed: beta.5 matrix `52095892781` attempt 2 and main post-promotion `52094378902` attempt 3 passed all four jobs. Downloaded beta.5 reports confirm native execution, exact public versions, starter 0.1.1, dev/HMR, and build/preview on all three targets. Earlier Darwin attempts failed runner acquisition before executing steps; targeted retries completed without changing the required checks.
  - Website release correction completed: user-approved tag/GitHub release-only publication shipped in `9936ca8` / PR #20, merge `6a8f00a`. Release run `52051688026` published website v1.2.0; main and the tag point to the merge commit with PR protection intact. PR/post-merge CI passed both Astro and Docker checks; all 6 public-site checks passed in 5.3s. Website #19 and its Public Alpha milestone are closed. See [[docs/release/public-alpha#Website Release Protection Conflict]].
  - Branch protection: main requires PRs, the source guard plus all four Tests checks from GitHub Actions, strict freshness, and administrator enforcement; deletion/force pushes are blocked. The maintainer explicitly chose zero required human approvals and removed the independent-reviewer prerequisite. A live query confirmed zero required approvals, no mandatory code-owner review, and no last-push approval. Decision: [[docs/release/public-alpha#Required Review Policy]]. Default-main onboarding files are anonymously accessible.
  - Artifact scope completed: the maintainer approved bundled native binaries as the alpha distribution and deferred the original download-installer criterion to #126, outside the alpha milestone. #109 is closed against that approved scope; the unimplemented installer requirement is preserved in the follow-up. Decision: [[docs/release/runtime-distribution#Approved public-alpha scope]].
  - Validation: anonymous repository and artifact access, CI status, release inventory, and the platform matrix.
- [x] F7. Validate the public alpha internally, triage findings, and update milestones from verified evidence.
  - Created: 2026-12-22T17:20:00Z
  - Commits: `f66a066`.
  - Completed: 2026-12-28, against the maintainer-approved internal-validation scope and the verified executions below.
  - Issue: `mate#103`.
  - Approved scope revision: on 2026-12-28 the maintainer chose internal maintainer/agent testing instead of requiring external participants. Decision: [[docs/release/public-alpha#Internal Validation Scope]].
  - Validation plan: exact public versions and environments; isolated native/CLI create/dev/HMR/build/preview across all three targets; live website/playground browser scenarios; the exact nested-counter regression; tracked dispositions for actionable findings; an internal evidence summary in #102.
  - Current primary set: Mate `0.9.0-beta.3` with canonical starter `0.1.1`, matching the deployed guide and main README. Beta.5 is additionally checked as a separate published artifact set.
  - Historical external invitations: https://github.com/getmatedev/mate/issues/103#issuecomment-8110672371 and https://github.com/getmatedev/mate/issues/103#issuecomment-8131608732. Their participant quota is superseded, not represented as fulfilled by internal testing.
  - Fresh internal results on 2026-12-28: isolated Darwin beta.3 workflow passed in 10.7s; beta.5 passed in 10.4s; all six deployed-site browser checks passed in 5.5s. Separate local JSON/JUnit reports are retained under `.release-validation/internal-2026-12-28-*`.
  - Fresh three-target beta.3 CI validation `52358499901` passed all four jobs in attempt 2. Downloaded reports verify exact package/starter versions, both native tools, dev/HMR without reload, and build/preview on Darwin ARM64, Linux x64 GNU, and Windows x64 MSVC. The first Darwin attempt never acquired a runner; the targeted retry passed.
  - Internal execution report: [[docs/release/internal-alpha-validation]].
  - Published evidence and dispositions: https://github.com/getmatedev/mate/issues/102#issuecomment-8161157272 and https://github.com/getmatedev/mate/issues/103#issuecomment-8161157331. No blocking product defect was observed in the covered scenarios; documentation integration and final issue/milestone closure follow the normal PR flow.

## Working Tree Notes

- Existing Mate memory edits belong to the public-alpha planning work.
- Existing website work includes deletion of `public/favicon.svg` and untracked `.DS_Store` files; preserve these and exclude them from alpha commits.
- Website deployment uses the existing Dokploy integration triggered by merges into website main; require its PR CI to pass and verify getmate.dev after deployment. See [[docs/release/public-alpha#Website Deployment Integration]].
- The user approved a build exception for this plan on 2026-12-23. It is saved in the global `AGENTS.md` and is authorized in the active instructions for this execution.
- Run native/WASM regeneration and the mandatory gates, including `bun run test:ci` and `bun run --filter @getmate/tree-sitter-mate test`, under that scoped exception.
- Mark an item complete only with implementation, verification, and commit references. Identify internal local/CI executions as their actual evidence source and preserve historical scope changes explicitly.

## Progress Log

- 2026-12-22T17:20:00Z — F0 — pending — Inspected all three working trees, created feature branches, recorded the selected MIT license, and received git workflow authorization.
- 2026-12-22T17:53:22Z — F1 — mate `9507742`, templates `057d8ec`, website `66eacec` — Added MIT licensing, contributor onboarding, and reproducible reporting templates.
- 2026-12-22T17:53:22Z — F2 — `64e18fd` — Added beta/stable publication policy, branch promotion guard, version synchronization, artifact inventory, and passing release tests.
- 2026-12-22T17:53:22Z — F3 — templates `cc01d6b` — Fixed release archives including local node_modules; verified committed-source packaging, checksums, and rejection of uncommitted source.
- 2026-12-22T17:55:40Z — F3 — mate `1aa9597` — Synced the canonical starter, added provenance/drift checks, and passed all 40 CLI tests. Browser compatibility verification is blocked by the local-build prohibition.
- 2026-12-22T18:03:18Z — F4 — pending — Continued independent website/runtime work on user request; production build gates remain pending.
- 2026-12-23T15:45:33Z — F2/F4/F5 — `aa3b0ad`, `9160742`, `89015a9`, website `4d2a78d` — Repaired runtime assembly and preview registration, prepared the nested-lowering correction, and verified candidate browser behavior.
- 2026-12-23T15:45:33Z — F6 — templates `f5c5ee8`, `00b99da`, `280deb4` — Integrated MIT through PR #4 with a passing manifest CI check; opened all three repositories and verified anonymous source access.
- 2026-12-23T16:57:49Z — F4/F5 — pending — User approved the scoped build exception and the global rule was updated. Confirmed the exception is authorized in the active instructions; resume regeneration and validation.
- 2026-12-23T17:13:12Z — F5 — pending — Regenerated grammar/compiler/playground, passed five Rust tests, and passed all mandatory local gates. Added the exact nested-counter fixture and reviewed the normalized self-closing-tag snapshot change.
- 2026-12-23 — F3 — templates `ff506d6` — Passed isolated packed-candidate installation, production build/preview, and nested-counter interaction; manifest and packaging checks passed. Transitive dependency overrides keep the candidate graph free of the defective registry runtime.
- 2026-12-23 — F5 — `935085a` — PR #111 run `51395473095` installed a different Chromium revision from root-level bunx. Scoped browser installation to the tests workspace; repeated all three mandatory local gates successfully before the next push.
- 2026-12-23 — F5/F6 — `da634c4` — The browser-version correction exposed unsupported Ubuntu 26.04 in run `51397791130`. Pinned Linux test/release runners to Ubuntu 24.04 and supplied the setup-node authentication variable to the semantic-release publish step.
- 2026-12-23 — F3/F4 — templates `30cc51f`, website `1668bb1` — Pinned compatibility/browser CI to Ubuntu 24.04 for their locked Playwright 1.60.0; commits remain local pending the corrected public runtime release.
- 2026-12-23 — F6 — `bb52dd3` — Merged PR #111 after all checks passed; post-merge beta Tests passed. Dispatched release `51401013878`, which stopped before builds/publication because npm rejected the existing token with E401.
- 2026-12-23 — F6 — issue #112 — Created the requested OIDC migration issue with enhancement label, Public Alpha milestone, and links to #102/#65/#109. Verified replacement-token update metadata; authentication remains untested.
- 2026-12-23 — F5 — `568606a` — Reproduced the capture verifier's false-success exit with a real subprocess test, removed the overriding exit(0), and passed the highlighter suite (2 tests) plus the real 26-capture comparison. Added explicit unit-test CI wiring.
- 2026-12-23 — F6 — run `51427564461` — Replacement token passed preflight; all three native builds and WASM assembly succeeded. First npm publish failed with EOTP after semantic-release created commit/tag `22dd4de` / `v0.9.0-beta.1`.
- 2026-12-23 — F5/F6 — `0e874b8` — Merged capture-verifier PR #113 after all required local gates and CI run `51429318916` passed. Publication remains blocked by npm's interactive 2FA requirement; awaiting maintainer confirmation of the token configuration.
- 2026-12-27T00:54:47Z — F3/F5/F6 — `ab98a99` — Run `52032979988` published 0.9.0-beta.2 after the credential update. Verified six public npm tarballs and six native archive checksums; Darwin native help, public CLI create/install/build, and standalone nested-counter production preview passed.
- 2026-12-27T02:59:47Z — F3/F4/F6 — mate `e4a3ff7`, website `4e98166` — Merged PRs #115 and #18 with exact head checks after green CI. Website release subsequently hit a protected-main direct-push rejection; production deployment and the Mate OIDC dry run are under verification.
- 2026-12-27 — F4 — website `4e98166` — Dokploy deployed the public beta-aligned site. All six production browser tests passed in 8.3s against https://getmate.dev; post-merge website CI passed. F4 is complete.
- 2026-12-27 — F3/F6 — templates `95d69af` — Closed the templates Public Alpha milestone after verifying zero open issues and the published starter/handoff evidence. The next CLI publication remains tracked in Mate #107.
- 2026-12-27 — F6 — run `52048545010` — OIDC release dry run passed all build/preflight/release-calculation jobs and selected 0.9.0-beta.3 without creating its tag or publishing. Recorded website release blocker #19 and closed website #16/#17 with linked public browser evidence.
- 2026-12-27 — F1/F6 — Found the root README still selecting broken 0.8.0. Aligned create/install commands with the verified beta and linked the trial guide to the deployed version-pinned instructions. See [[docs/release/public-alpha#Alpha Onboarding Version Pin]].
- 2026-12-27 — F6/F7 — Retried the cancelled post-merge Darwin job after GitHub reported runner capacity constraints; run `52047669667` is fully green. Published the external trial invitation in #103 without counting automated checks as tester reports.
- 2026-12-27 — F6 — User approved the recommended tag/GitHub release-only policy for website #19. Implementing explicit analyzer/notes/GitHub plugins, a development-version placeholder, and historical-changelog documentation before validating the actual release.
- 2026-12-27T03:38:13Z — F6 — website `9936ca8`, `6a8f00a` — Published website v1.2.0 in run `52051688026` with main still requiring PRs and both main/tag at the merge commit. Post-merge CI and all six production checks passed; closed website #19 and the website milestone with linked evidence.
- 2026-12-27 — F6 — Saved and verified the @getmate/mate GitHub Actions Trusted Publisher after the maintainer completed browser 2FA. npm requires a real publish to validate it. The compiler connection is prepared but requests another 2FA confirmation; configuration is currently 1 of 6 saved.
- 2026-12-27 — F6 — Verified the saved @getmate/compiler connection after its 2FA confirmation (2/6 saved). Prepared @getmate/tree-sitter-mate with the same binding and publishing permission; npm requests another maintainer 2FA confirmation.
- 2026-12-27 — F6 — Verified the saved @getmate/tree-sitter-mate connection after its 2FA confirmation (3/6 saved). Prepared @getmate/highlighter; its save awaits maintainer 2FA.
- 2026-12-27 — F6 — Verified the saved @getmate/highlighter connection after its 2FA confirmation (4/6 saved). Prepared @getmate/playground; its save awaits maintainer 2FA.
- 2026-12-27 — F6 — Verified the saved @getmate/playground connection after its 2FA confirmation (5/6 saved). Prepared the final @getmate/vite-plugin connection; its save awaits maintainer 2FA.
- 2026-12-27 — F6 — Verified the saved @getmate/vite-plugin connection after the final 2FA confirmation. All 6 package bindings are saved with direct publishing permitted; proceeding to real OIDC publication from the green beta head c2d75bd.
- 2026-12-27T04:24:06Z — F3/F6 — `cc0c3bd` — OIDC run `52055946843` published 0.9.0-beta.3 and starter 0.1.1. Verified anonymous artifacts, all starter digests, six signed provenance bindings, and all three platform reports from green matrix `52056841072`; all npm connections now show Valid.
- 2026-12-27T04:42:55Z — F4/F6 — website `da6ba1b`, `26edbdb` — Integrated the verified beta.3 set through PR #21, with green CI and website release v1.2.1. Six production browser checks passed; #107 is closed with published-starter evidence. Automatic/main migration and token retirement remain pending.
- 2026-12-27 — F6 — `27c4d2f`, `2737ba3` — Implemented the approved beta-only guards and tested-source provenance mapping. All 19 release tests and required gates passed; #119 merged. Protected permanent beta against automatic deletion and opened promotion #120.
- 2026-12-27T08:24:07Z — F6 — `455a8d0` — Promoted beta to main through #120 with green Tests/source guard. Main now enforces PRs and five checks, including for admins; independent review remains pending. Explicit main publication dispatch skipped all jobs; latest stayed 0.8.0. Preparing a beta checkpoint push to verify the automatic OIDC path.
- 2026-12-27T08:47:39Z — F6 — `97c12c1` — Automatic beta.4 publish was rejected with E422 by npm's provenance identity check. No compiler beta.4 package or GitHub release is available; beta.3 remains current. Paused Release while replacing environment rewriting with a native beta dispatch and expected-tested-SHA validation.
- 2026-12-27T10:31:49Z — F6 — `cf44af3`, `adac126`, `576a977`, `86d2e24`, `662398a` — Restored the automatic pipeline with a native beta publisher and published beta.5. Verified six public packages/provenance bindings, native archive checksums, binary aliases, and starter 0.1.1; removed the unused repository NPM_TOKEN secret. npm token revocation remains behind maintainer 2FA.
- 2026-12-27 — F6 — Rechecked both remaining CI runs and repository secret absence. Retried main's Darwin job after confirming a hosted-runner acquisition failure; main attempt 3 and beta.5 attempt 2 are queued. npm's individual token-deletion page still awaits maintainer 2FA. Related: [[docs/release/public-alpha#OIDC Publication Preparation]].
- 2026-12-27 — F6 — Verified npm's `deleted 1 token` confirmation and empty token list after maintainer 2FA; repository Actions secrets are also empty. Both pending CI runs are now fully green. Downloaded all three beta.5 installation reports and reran the three mandatory local gates successfully before the evidence handoff. Related: [[docs/release/public-alpha#OIDC Publication Preparation]].
- 2026-12-27 — F6 — `5fd9bb1`, `5d04799`, `0c29ab6` — Integrated the completed OIDC/token-retirement evidence through #124/#125 and closed #112. Main post-merge Tests `52119115158` passed all four jobs in attempt 3 after two Darwin runner-acquisition cancellations; the coordinator's handoff now records the successful final result.
- 2026-12-27 — F6 — The maintainer explicitly approved keeping all three native targets bundled for alpha and moving download-installer work to a later task. Created #126 outside the alpha milestone, preserved the original criterion there, updated the coordinator, and closed #109 against the approved bundled-distribution scope. Related: [[docs/release/runtime-distribution#Approved public-alpha scope]].
- 2026-12-27 — F6 — The maintainer explicitly declined a required reviewer. Verified that main already uses zero required human approvals while requiring PRs, the source guard and four Tests checks, strict freshness, administrator enforcement, and blocked force pushes/deletion. Recorded the approved policy and removed the pending-reviewer prerequisite. Related: [[docs/release/public-alpha#Required Review Policy]].
- 2026-12-27 — F6 — `4fe8302`, `8cae8ac`, `d73dfc8` — The maintainer-triggered Darwin retry completed promotion run `52162064976` successfully in attempt 4. Merged #131 with its exact tested head, verified the identical promoted tree and current protection settings, and closed #65 after documenting the approved zero-required-review policy. Post-merge main Tests `52177750424` passed all four jobs. F6 is complete; #126/#129 are post-alpha follow-ups. Related: [[docs/release/public-alpha#Required Review Policy]].
- 2026-12-27 — F7 — baseline `d73dfc8` — Started external trial collection using the version-pinned beta.3/starter 0.1.1 guide and published a copyable report template in #103. There are still zero verified independent reports; the coordinator and alpha milestone remain open for actual submissions and triage.
- 2026-12-28T18:25:44Z — F7 — baseline `7120e69` — The maintainer replaced the external-participant requirement with internal maintainer/agent validation. Updated the acceptance scope and started fresh public-package, deployed-site, and hosted three-target checks. Related: [[docs/release/public-alpha#Internal Validation Scope]].
- 2026-12-28 — F7 — `f66a066` — Completed fresh internal validation: local public beta.3/beta.5 workflows, six deployed-site browser scenarios, all three hosted beta.3 targets in run `52358499901`, and the mandatory local gates. Inspected per-target reports and documented the resolved runner-capacity cancellation and nonblocking install observation. Published the evidence in #103/#102 and committed the detailed internal report; F7 validation is complete under the revised scope. Related: [[docs/release/internal-alpha-validation]].

## Verification and Handoff

Initial implementation checks:

- Mate: `bun run test:release` (5 tests).
- Mate: `bun scripts/release/smoke-test-artifact-packaging.ts`.
- Mate: `bun run --filter @getmate/mate test` (40 tests).
- Mate: `bun run --filter @getmate/mate check:template-source --source /Users/walter/Documents/getmate/templates`.
- Mate: `bun run --filter @getmate/mate check:template-versions`.
- Mate: `bun run --filter @getmate/highlighter test` (1 test).
- Templates: `bun run test` (manifest validation and 1 packaging regression test).

Historical continuation checks before regeneration:

- `bun run test:release`: 9 passed, including fresh compiler package import/launcher execution and missing-export/native-target rejection.
- `bun scripts/release/smoke-test-artifact-packaging.ts`: passed with grammar CLI launcher verification.
- `bun run --filter @getmate/playground test`: 2 passed.
- `bun run --filter @getmate/highlighter test`: passed.
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:4184 bun run test:e2e --grep-invert 'nested counter' --workers=1`: 5 passed using a temporary candidate configuration. This was not the complete production gate.
- The separate nested-counter browser regression failed as expected for the old WASM: expected `0`, received `{count}`. It remains a normal failing regression test, not a skipped test.
- Real existing 0.8.0 WASM loaded through the repaired wrapper in Node, and the Darwin native CLI launcher printed help successfully.
- `rustfmt --emit stdout` parsed the modified Rust source; this does not replace compilation or Cargo tests.
- Templates PR #4: `Validate template manifests` passed in GitHub Actions. The pre-existing compatibility job was skipped by its actor condition; the licensing/documentation PR used the manifest check.

Candidate browser setup used the existing npm 0.8.0 JS/WASM artifacts, downloaded
0.8.0 native archives, a newly assembled API/CLI wrapper, and current playground
source. The temporary Astro configuration aliased the candidate and excluded
web-tree-sitter from dependency optimization so its WASM retained the correct
URL. The source Rust correction was not present in that old WASM.

Runtime and production validation to execute under the approved exception:

- `bun run test:ci` builds Storybook.
- `bun run --filter @getmate/tree-sitter-mate test` builds the grammar/runtime.
- Template browser compatibility tests build the generated application.
- The scoped exception is saved in the global agent rule and active for this plan.
- The templates licensing/documentation PR used that repository's existing, non-building manifest validation. Its result is not runtime compatibility evidence for the broader template changes.

Latest candidate verification:

- `MATE_CANDIDATE_MANIFEST=<six-local-tarball-manifest> bun run test:compat` in templates: 1 browser test passed after a clean install, production build, and preview; nested `strong` changed from `0` to `1`.
- `bun run test` in templates: manifest validation and the committed-source packaging regression passed.
- `CI=1 bun run test:ci`: 25 Jest tests and 14 Chromium Storybook interactions passed again.
- `bun run --filter @getmate/tree-sitter-mate test`: 4 passed; `bun run --filter @getmate/highlighter test`: 1 passed.
- Root-level `bunx playwright --version` resolved 1.52.0 locally, while the same command in `tests` resolved the locked 1.60.0. CI browser installation now uses that workspace.
- These local tarballs retain candidate version 0.8.0; they are not the unchanged packages available from npm and are not publication evidence.
- Capture verifier corrected and verified in `568606a`: both failure paths now return status 1, success returns 0, and the real Node/browser comparison matches 26 captures. See [[docs/release/public-alpha#Capture Verification Exit Status]].

Public release verification:

- `v0.9.0-beta.2` is published and all six package `beta` tags resolve to `0.9.0-beta.2`; stable `latest` remains `0.8.0`.
- Public tarballs contain their declared entrypoints and all three required native targets where applicable. Internal Mate dependencies use the same exact version.
- All six native archives were downloaded anonymously and matched `checksums.txt`.
- Darwin ARM64, Node.js `v22.22.0`, Bun `1.3.13`: native tools launch; registry CLI creates an app that installs and builds successfully.
- `MATE_VERSION=0.9.0-beta.2 bun run test:compat`: 1 Chromium test passed with production build/preview and nested-counter interaction.

Latest integration verification (2026-12-27):

- `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e`: all 6 production browser tests passed in 8.3 seconds.
- `CI=1 bun run test:ci`: 25 Jest tests and 14 Storybook interactions passed.
- `bun run --filter @getmate/tree-sitter-mate test`: 4 passed.
- `bun run --filter @getmate/highlighter test`: 2 passed.
- Release dry run `52048545010`: all six jobs passed; native builds include all three advertised targets.
- Website release v1.2.0: PR CI `52051461385` and post-merge CI `52051688064` passed both Astro and Docker suites. Release `52051688026` passed, main/tag commit and protected-branch policy were verified, and all 6 public browser checks passed in 5.3 seconds.

Automatic OIDC completion verification (2026-12-27):

- Beta.5 public-install matrix `52095892781` and main post-promotion Tests `52094378902`: all four jobs passed in each run.
- Downloaded beta.5 reports verify native binaries, exact package versions, canonical starter 0.1.1, dev/HMR, and production build/preview on Darwin ARM64, Linux x64 GNU, and Windows x64 MSVC.
- npm confirmed the legacy account token deletion and zero remaining tokens; repository Actions secrets are empty.
- Repeated `CI=1 bun run test:ci`, `bun run --filter @getmate/tree-sitter-mate test`, and `bun run --filter @getmate/highlighter test`: all passed; local logs are in `mate-gates-rBnECW` under the session temporary directory.

Next:

1. Integrate the completed internal-validation documentation through the normal beta/main flow.
2. Finalize #103/#102 and close the revised alpha milestone after integration; all validation criteria have verified evidence.

Post-alpha: implement and validate the download installer in #126 before
reconsidering bundled native assets; stable activation is tracked in #129 and
requires an explicit later maintainer decision. Technical delivery, #65/#109/#112,
three-target verification, and legacy-token retirement are complete.

Related: [[docs/release/public-alpha]]
