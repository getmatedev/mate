# Props Beta Validation

## Corrected beta and main promotion

What: The corrected `0.10.0-beta.2` passed public validation and was promoted to
main through [#150](https://github.com/getmatedev/mate/pull/150) on 2026-12-30.
The starter repair was integrated through [#149](https://github.com/getmatedev/mate/pull/149)
at `808eea9446124f72c5b1ec43d5e7dd60d533e415`, the exact source of
[release 52737996728](https://github.com/getmatedev/mate/actions/runs/52737996728).

Why: The unchanged canonical starter had to pass with published packages before
promotion. Local compiler tests and the earlier props-only probe were insufficient.

Where: The exact-beta [public-install matrix 52739794454](https://github.com/getmatedev/mate/actions/runs/52739794454)
passed on Darwin ARM64, Linux x64 GNU and Windows x64 MSVC in attempt 2. Downloaded
reports are in `.release-validation/ci-52739794454/`. The isolated six-package
consumer also passed the original starter's dev/HMR/build/preview, props and all
shadow modes, native/WASM parity, and signature/provenance validation in
`.release-validation/props-0.10.0-beta.2/verified/`.

Learned: Registry readiness was checked before dispatching exact-version tests.
The beta-to-main history synchronization (`76f6c72`) and promotion merge
`ba7992d81e21d00f584de314a2fdc8248941add7` preserve the verified beta.2 file tree.
All promotion checks passed without bypassing main protection.

## Verified normal publication

Post-merge [Tests 52754505517](https://github.com/getmatedev/mate/actions/runs/52754505517)
passed in attempt 1. The automatic [dispatcher 52755481495](https://github.com/getmatedev/mate/actions/runs/52755481495)
started native-main [release 52755514413](https://github.com/getmatedev/mate/actions/runs/52755514413)
from the merged SHA; publication also passed in attempt 1.

What: [0.10.0](https://github.com/getmatedev/mate/releases/tag/v0.10.0) was published
on 2026-12-30 at 13:10:30Z. At publication, its tag and main both pointed to
`ba7992d81e21d00f584de314a2fdc8248941add7`. All six packages expose latest `0.10.0`
and beta `0.10.0-beta.2`, with matching internal dependencies and public entrypoints.

Why: The normal release delivers the verified props and compatibility fixes
through the protected main branch's native publisher identity.

Where: `.release-validation/props-0.10.0/verified/` records a passed isolated
consumer (30.9 seconds), including the unchanged starter's dev/HMR/build/preview,
native/WASM output and diagnostics, props behavior, and default/none/open/closed
shadow configurations. npm 11.21.0 signature auditing returned zero invalid or
missing entries. All six verified provenance bundles match `refs/heads/main`,
the merged source SHA, `workflow_dispatch`, `.github/workflows/release.yml`,
`52755514413/attempts/1`, and their published package digests.

Learned: All six exact registry versions became visible before consumer checks
were started; successful publication alone does not establish registry readiness.
The push checks use the existing 0.9.0 public-install baseline. Exact 0.10.0
installation was separately verified in the successful
[matrix 52808649451](https://github.com/getmatedev/mate/actions/runs/52808649451).

## Verified exact-version public installation

The fresh [matrix 52808649451](https://github.com/getmatedev/mate/actions/runs/52808649451)
passed in attempt 1 on the unchanged release source
`ba7992d81e21d00f584de314a2fdc8248941add7`. All three downloaded reports confirm
exact `0.10.0` installation, anonymous native archive downloads/checksums/execution,
CLI create/install, dev/HMR without document reload, and production build/preview.
The full source regression job also passed. Reports are retained in
`.release-validation/ci-52808649451/`.

- Darwin ARM64: Node 22.24.0, Bun 1.3.13, kernel 24.6.0.
- Linux x64 GNU: Node 22.23.5, Bun 1.3.13, kernel 7.0.0-1020-azure.
- Windows x64 MSVC: Node 22.24.0, Bun 1.3.13, Windows 10.0.26100.

All six native archives were executed and checksummed on their matching targets.
All reports identify canonical starter `0.1.1`, revision
`95d69afd7232b5a94667f1166ba2d36f9d3edc3c`. The same harness also passed locally
on Darwin ARM64 in 11.0 seconds; its report is
`.release-validation/stable-0.10.0/darwin-arm64/reports/darwin-arm64.json`.

The earlier [run 52757451845](https://github.com/getmatedev/mate/actions/runs/52757451845)
retains its failed/canceled history: the first three Darwin attempts were canceled
after approximately 15 minutes without executing steps or producing logs. The
fourth queued retry was canceled before dispatching the fresh full matrix with
the same source and exact version. GitHub reported an Actions incident during
the initial attempts and runner-capacity constraints on the successful Darwin
job. The new run supplies the missing hosted evidence; the earlier attempts are
not counted as successful validation.

## Website adoption and deployment

What: [Website #23](https://github.com/getmatedev/website/pull/23) adopted exact
`@getmate/mate` and `@getmate/playground` `0.10.0` pins and the matching six-package
lockfile. Implementation `1046749` was merged as
`e02b7ebe2fc76ff9e294c91b65ea49131dd388cb` on 2026-12-30. Website release `v1.2.3`
points to that same main commit.

Why: The website still consumed `0.9.0` after publication. Explicit consumer
adoption aligns its compiler, playground, displayed version and getting-started
command with the verified public package set.

Where: `getmatedev/website` changes `package.json`, `bun.lock` and `README.md`.
Frozen installation and six local production-preview scenarios passed (17.1s).
[PR CI 52806719272](https://github.com/getmatedev/website/actions/runs/52806719272)
and [post-main CI 52807203942](https://github.com/getmatedev/website/actions/runs/52807203942)
passed both the production preview and deployment-image browser suites.
[Release 52807203765](https://github.com/getmatedev/website/actions/runs/52807203765)
published `v1.2.3`. After Dokploy deployed, the public homepage displayed `0.10.0`
and `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e` passed all six
scenarios (4.7s), including compile/preview interaction and playground editing.

Learned: The website's existing displayed-version and onboarding tests derive
their expected version from the exact dependency pin. Updating the two direct
pins changed only the six Mate lockfile entries. The existing checkout's prior
local changes were preserved by using an isolated worktree.

## Historical beta.1 publication and integrity

`0.10.0-beta.1` was published by native-beta
[52727153735](https://github.com/getmatedev/mate/actions/runs/52727153735), attempt 1,
from `a21c73293f79b22a70560e2af693c58b8a3d8887`. The tag and beta head matched.
At that verification, all six packages exposed beta `0.10.0-beta.1` and latest
`0.9.0`, with matching internal dependencies and public entrypoint files.

An isolated Darwin consumer installed the six exact public packages and passed
native/WASM output parity, read-only diagnostics, preserved output on failure,
and four production build/preview configurations (default, none, open, closed).
Props updates, callback identity, falsy values, undefined/default reset,
per-instance object defaults, and explicit component shadow overrides passed.

npm 11.21.0 `audit signatures --json --include-attestations` reported no invalid
or missing entries. All six verified package provenance bundles matched beta,
the source SHA, `workflow_dispatch`, `.github/workflows/release.yml`, the release
run/attempt and the published package digest. Local reports:
`.release-validation/props-0.10.0-beta.1/verified/`.

## Historical beta.1 promotion blocker

The exact-version public-install matrix
[52728840242](https://github.com/getmatedev/mate/actions/runs/52728840242) failed.
Attempt 1 ran before npm had finished processing all packages; Linux and Windows
could not resolve the compiler version. The queued Darwin job was canceled before
retrying the unsuccessful jobs after registry readiness was confirmed.

Attempt 2 installed the exact packages and executed/checksummed the native
archives, but all three platforms failed to render the unchanged generated
starter. Vite reported `Mate 1:41: invalid Mate syntax` for `src/app.mate`.
The isolated props probe used a different app and does not establish starter
compatibility. `0.10.0-beta.1` is therefore **not approved for promotion**.

What: Direct native parsing of the bundled canonical starter reproduces a missing
semicolon on its first import.

Why: The ASI scanner consumes `>` after closing the final quoted root attribute,
then looks into the element's children. The strict validation introduced with
props rejects the recovery node instead of silently compiling it.

Where: `packages/tree-sitter-mate/dev/src/scanner.c` and
`packages/mate/templates/default/src/app.mate` (unchanged reproduction).

Resolution: [[features/014-starter-asi-compatibility/checklist]]. The corrective
PR and replacement beta completed the required public-install validation, as
recorded in [corrected beta and main promotion](#corrected-beta-and-main-promotion).

The scanner repair now passes local native, WASM and browser tests against the
unchanged starter, along with the full required gates. This does not change the
validation status of the already published beta.

Related: [[docs/release/stable-publication]], [[docs/language/mate-spec/02-props]], [[docs/language/mate-spec/04-shadow-dom]], [[docs/language/mate-spec/known-gaps]], [[features/012-props-v1/checklist]], [[features/014-starter-asi-compatibility/checklist]], [[features/015-props-release-adoption/checklist]].
