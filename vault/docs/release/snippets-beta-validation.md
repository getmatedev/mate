# Snippet Release Validation

## Beta delivery checkpoint

What: Mate-to-Mate snippet composition and the additive source-analysis API were
published in [0.11.0-beta.1](https://github.com/getmatedev/mate/releases/tag/v0.11.0-beta.1)
on 2026-12-31, after [#153](https://github.com/getmatedev/mate/pull/153) merged into beta.

Why: Public packages, native assets and signed provenance must establish delivery
independently of workspace builds before normal-release promotion.

Where: Source and tag `25299042834720fb863b331f4b53bb732cde04ac`, native-beta publisher
[53050768528](https://github.com/getmatedev/mate/actions/runs/53050768528), attempt 1.
The beta branch pointed to that source at publication; subsequent documentation
commits do not change the immutable release source.

At beta delivery, all six registry packages were verified at `beta=0.11.0-beta.1`
and `latest=0.10.0`:

- `@getmate/mate`
- `@getmate/compiler`
- `@getmate/tree-sitter-mate`
- `@getmate/vite-plugin`
- `@getmate/highlighter`
- `@getmate/playground`

Internal dependencies are pinned to the same exact beta version. Source manifests
retain their development versions under the existing release-source policy.

## Automatic publication evidence

| Stage | Evidence | Result |
| --- | --- | --- |
| Post-merge Tests | [53050059115](https://github.com/getmatedev/mate/actions/runs/53050059115) | Passed |
| Automatic dispatcher | [53050750038](https://github.com/getmatedev/mate/actions/runs/53050750038) | Passed |
| Native beta publication | [53050768528](https://github.com/getmatedev/mate/actions/runs/53050768528), attempt 1 | Passed |
| Exact-version public-install matrix | [53051714017](https://github.com/getmatedev/mate/actions/runs/53051714017), attempt 1 | Passed |

The publisher used `refs/heads/beta`, `workflow_dispatch` and the tested merge SHA.
All three native builders, the WASM builder and semantic-release completed. The
tag `v0.11.0-beta.1` points to the same source.

## Public consumer and provenance

An isolated registry consumer passed in 35.8 seconds, with module paths checked
to remain outside the workspace dependency graph. It verified:

- Canonical starter create/install, dev/HMR without reload and production build/preview.
- Existing props/defaults/callbacks and project/component Shadow DOM configuration.
- Matching native/WASM snippet output, readonly-parameter diagnostics and preserved
  output after an invalid compile.
- Source-analysis schema 1 and public highlighter captures for snippets.
- Stable captured-state updates through forwarding, receiver arguments and event ownership.
- Implicit children, native `HTMLElement.children`, focus/selection retention,
  optional-call side-effect suppression and closed-root callbacks with none/open roots.
- HMR of a snippet retained in state, without reloading the document.
- Zero browser errors.

`npm audit signatures --json --include-attestations` passed with 21 verified entries,
zero invalid entries and zero missing entries. All six Mate attestations match
the beta ref, release workflow, merge SHA, registry package digest and invocation
`53050768528/attempts/1`.

Local raw records are in `.release-validation/snippets-0.11.0-beta.1/`:
`props-shadow-proof.json`, `audit-signatures.json`, `playwright.json` and `SUMMARY.md`.
The reusable isolated consumer harness enables snippet checks through
`MATE_VERIFY_SNIPPETS=1`. A public summary is preserved on
[#153](https://github.com/getmatedev/mate/pull/153#issuecomment-8267568969).

## Exact-version platform matrix

The manual Tests run used `public_version=0.11.0-beta.1`; it is separate from
ordinary source CI's older public-install baseline. Downloaded JSON reports verify
the exact version, both native archives, checksums, execution, CLI installation,
dev/HMR and build/preview on every advertised target:

| Target | Node | Bun | Result |
| --- | --- | --- | --- |
| Darwin ARM64 | 22.24.0 | 1.3.13 | Passed |
| Linux x64 GNU | 22.23.5 | 1.3.13 | Passed |
| Windows x64 MSVC | 22.24.0 | 1.3.13 | Passed |

Reports are retained under `.release-validation/ci-53051714017/`. The canonical
starter remains version `0.1.1`, revision
`95d69afd7232b5a94667f1166ba2d36f9d3edc3c`, with its ten recorded source digests.

## Editor boundary

The implementation includes compiler-backed VSCode completion, navigation, hover,
diagnostics and TextMate highlighting, verified with real VSCode 1.82.0 and 1.132.0
hosts. The extension requires VSCode 1.82+; Emscripten explicitly targets Node.js 18.3+.

VSIX assembly is tested, while Marketplace publication follows its separate opt-in
workflow. The six npm packages and native release assets do not constitute a
Marketplace extension publication.

## Verified normal publication

Promotion [#155](https://github.com/getmatedev/mate/pull/155) merged beta into main at
`4c4b36a55bc9a1a05a471ec447980e42d4423651`. Native-main
[53056476130](https://github.com/getmatedev/mate/actions/runs/53056476130), attempt 1,
published [0.11.0](https://github.com/getmatedev/mate/releases/tag/v0.11.0) on
2026-12-31 at 23:41:22Z. The tag and main matched that tested source at publication.
Post-main Tests [53055949554](https://github.com/getmatedev/mate/actions/runs/53055949554)
and dispatcher [53056449857](https://github.com/getmatedev/mate/actions/runs/53056449857)
also passed.

All six packages were verified at `latest=0.11.0`, with `beta=0.11.0-beta.1` retained,
and their manifests pin internal Mate dependencies to the same exact normal version.
The inventory records the normal version/channel, all native artifacts and the same
canonical starter 0.1.1 provenance.

The isolated normal-version consumer passed in 32.3 seconds with snippets enabled.
It repeated native/WASM parity, source analysis, readonly diagnostics, captured
reactivity/forwarding, receiver arguments, events, implicit/native children,
optional-call side effects, focus/selection, HMR, props and Shadow DOM checks.
There were no browser errors. Signature auditing verified 21 entries with zero
invalid/missing entries; all six Mate attestations match `refs/heads/main`,
`workflow_dispatch`, the release workflow, source `4c4b36a`, package digests and
`53056476130/attempts/1`.

The exact-version [0.11.0 matrix 53057489606](https://github.com/getmatedev/mate/actions/runs/53057489606)
passed in attempt 1 on Darwin ARM64, Linux x64 GNU and Windows x64 MSVC. Downloaded
reports verify all six native archive checksums/executions plus public create,
dev/HMR and production build/preview. Raw normal evidence is retained under
`.release-validation/snippets-0.11.0/` and `.release-validation/ci-53057489606/`.
The public completion record is on
[#155](https://github.com/getmatedev/mate/pull/155#issuecomment-8268440969).

## Website adoption and guidance

Website [#24](https://github.com/getmatedev/website/pull/24) adopted the exact
0.11.0 Mate/Playground package set and matching six-package lockfile, with other
dependency versions preserved. Main and website tag
[v1.3.0](https://github.com/getmatedev/website/releases/tag/v1.3.0) point to
`d8a4e8fb90405930c4cd5354c86d10cd427dabb5`.

The deployed [snippet guide](https://getmate.dev/docs/snippets) explains declarations,
renderable props, implicit children, ownership, optional calls/fallback and v1
boundaries. Its displayed sources are shared with four public-compiler checks;
browser tests follow the runnable example into the playground and verify shared
reactivity and editing. Mobile testing also covers navigation from Get Started
without page-wide code-block overflow.

- Local production preview: all eight browser scenarios passed (13.3s).
- PR [CI 53092289590](https://github.com/getmatedev/website/actions/runs/53092289590):
  example compilation, preview and Docker browser checks passed.
- Post-main [CI 53092607151](https://github.com/getmatedev/website/actions/runs/53092607151)
  and [Release 53092607197](https://github.com/getmatedev/website/actions/runs/53092607197) passed.
- `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e`: all eight scenarios
  passed against the deployed site (7.5s), displaying Mate 0.11.0.

Normal publication, public-package verification and website adoption are complete.
Preparation is tracked in [[features/017-snippet-stable-promotion/checklist]] and
delivery closure in [[features/018-snippet-release-adoption/checklist]].

Related: [[features/016-snippet-composition/checklist]], [[features/017-snippet-stable-promotion/checklist]], [[features/018-snippet-release-adoption/checklist]], [[docs/language/mate-spec/05-snippets]], [[docs/language/mate-spec/known-gaps]], [[docs/release/stable-publication]].
