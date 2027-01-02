# Public Release Validation

The [latest-publication rollout](https://github.com/getmatedev/mate/issues/129)
tracks current artifacts, supported targets, and verification evidence. The
completed [public-alpha coordinator](https://github.com/getmatedev/mate/issues/102)
retains the earlier beta validation history.
The maintainer approved internal maintainer/agent validation on 2026-12-28.
Use exact published versions and record the environment, commands, results, and
findings. Completion is based on internal execution and CI evidence; an external
participant quota is not required.

## Internal validation workflow

1. Follow the version-pinned installation and project-creation instructions on [the public website](https://getmate.dev/docs/get-started).
2. Record the CLI version with `bun run mate --version` in the generated project.
3. Start development with `bun run dev`, open the displayed URL, and click the counter.
4. Change the counter text, save, and check that the running application updates.
5. Run `bun run build`, then `bun run preview`, and verify the counter again.
6. Try a small component using syntax documented for the selected compiler version.
7. Report both successful steps and failures, including documentation that was unclear.

The advertised native targets are `darwin-arm64`, `linux-x64-gnu`, and
`win32-x64-msvc`. A platform is considered verified only when its result is linked
from the corresponding release validation record, currently [#129](https://github.com/getmatedev/mate/issues/129).

## What to include

- Exact Mate/compiler/playground and starter versions, where relevant.
- Operating system and architecture, Node.js version, Bun version, and browser.
- Whether this was a clean installation or an upgrade.
- Commands and steps, the smallest reproducing component, and relevant output.
- Expected behavior and actual behavior, including successful parts of the trial.
- The release/artifact URL and links to any related existing issues.

File compiler and CLI reports in [Mate](https://github.com/getmatedev/mate/issues/new/choose),
starter reports in [Templates](https://github.com/getmatedev/templates/issues/new/choose),
and website reports in [Website](https://github.com/getmatedev/website/issues/new/choose).
Link execution reports and findings from [the release validation tracker](https://github.com/getmatedev/mate/issues/129).

## Current scope

Maintainers can reproduce the public-artifact installation check with:

```bash
MATE_VERSION=0.9.0 bun run test:public-install
```

Set `MATE_REPORT_DIR` to retain separate results when validating more than one
version. The default compatibility baseline is normal release 0.9.0 with canonical starter
0.1.1. Earlier beta.3/beta.5 reports remain historical evidence for those versions.

The command copies its test harness to a temporary directory, installs the public
CLI in an isolated consumer environment, and verifies native downloads, checksums,
create/install, dev/HMR, production build, preview, and the exact nested-counter
regression. It writes JSON/JUnit evidence under `.release-validation/<target>/`.
The existing Tests workflow runs the check on all three advertised targets; its
manual `public_version` input selects an exact newer release for revalidation.

For a release that includes directory checking, also enable the manual Tests input
`project_check`. It sets `MATE_VERIFY_PROJECT_CHECK=1` on all three native targets
and requires the downloaded compiler and installed Node facade to pass the shared
project probe: recursive selection, exact exclusions, Unicode ranges, continued
errors, exits 0/1/2, empty projects and untouched files. Local runs use the same
environment flag alongside an exact `MATE_VERSION`. Inspect each report's
`projectCheck.native` and `projectCheck.facade` results. Historical compatibility
runs leave the flag off; new project-check delivery verification must enable it.

For ComponentGraph releases, also enable the manual input `component_graph` (local
equivalent: `MATE_VERIFY_GRAPH=1`). The shared probe requires native and facade
graphs, independent source/snapshot fingerprints, resolved edge integrity, exact
checker/UTF-16 diagnostics, operational exits and preserved source/output files.
It compares the facade with the installed Node/WASM API and both package APIs in
the browser, including recovery after invalid source. Inspect `componentGraph.native`,
`.facade` and `.browser` in every platform report. Keep this flag off for historical
versions without graph support; new graph delivery validation must enable it.

For releases with bundled compiler guidance, enable `bundled_skills` (local:
`MATE_VERIFY_SKILLS=1`) alongside the exact version. Inspect `bundledSkills.native`,
`.facade` and `.browser` on all three platforms: catalog and complete guides must
match the published version with `development: false`, preserve files, reject
unknown IDs/mixed operations and remain available offline. The Node and browser
reports must match native output; runtime environment overrides must not alter the
compiled identity. Leave the flag off for historical releases without guidance.

For repair-plan releases, also enable `repair_plans` (local: `MATE_VERIFY_REPAIR_PLANS=1`).
Inspect `repairPlans.native`, `.facade` and `.browser` on every target. The shared
probe verifies the three typed decision cases, exact checker diagnostics/source
identity, notNeeded/requiresDecision/unsupported/unavailable states, exits 0/1/2,
manual-example recovery and untouched source/output files. The browser and Node
reports must match native/facade results. Older compatibility versions leave this
flag off; delivery verification of repair plans must enable it.

Run the deployed-site suite from the website repository:

```bash
PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e
```

It verifies the displayed runtime, interactive home counter, playground loading
and editing, nested-counter reactivity, redirect origin/query preservation, and
installation/report links. Record local and hosted executions as internal evidence.

The complete `0.9.0` matrix passed on all three targets in
[run 52449800871](https://github.com/getmatedev/mate/actions/runs/52449800871).
The six public packages have verified main/source/run provenance from
[native-main publication 52448638226](https://github.com/getmatedev/mate/actions/runs/52448638226).

## Historical beta evidence

The complete `0.9.0-beta.3` matrix passed on Darwin ARM64, Ubuntu 24.04 x64, and
Windows Server 2025 x64 in [run 52056841072](https://github.com/getmatedev/mate/actions/runs/52056841072).
Per-target JSON/JUnit reports and the exact environment/version matrix are linked
from [issue #110](https://github.com/getmatedev/mate/issues/110).

This version was published through OIDC and includes canonical starter 0.1.1.
All six packages have verified registry signatures and provenance attestations
bound to the [release workflow](https://github.com/getmatedev/mate/actions/runs/52055946843).

Mate is experimental. Use the released language documentation and the
[known-gap list](../vault/docs/language/mate-spec/known-gaps.md) as the support
reference. Props, slots, routing, and other open design proposals need their own
implementation and verification before examples should rely on them.

Maintainers reproduce actionable findings, link duplicates, and prioritize
installation and starter failures before extending the language surface.
