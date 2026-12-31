# Snippet Beta Validation

## Delivery checkpoint

What: Mate-to-Mate snippet composition and the additive source-analysis API were
published in [0.11.0-beta.1](https://github.com/getmatedev/mate/releases/tag/v0.11.0-beta.1)
on 2026-12-31, after [#153](https://github.com/getmatedev/mate/pull/153) merged into beta.

Why: Public packages, native assets and signed provenance must establish delivery
independently of workspace builds before normal-release promotion.

Where: Source and tag `25299042834720fb863b331f4b53bb732cde04ac`, native-beta publisher
[53050768528](https://github.com/getmatedev/mate/actions/runs/53050768528), attempt 1.
The beta branch pointed to that source at publication; subsequent documentation
commits do not change the immutable release source.

All six registry packages were verified at `beta=0.11.0-beta.1` and `latest=0.10.0`:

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

## Promotion checkpoint

The beta delivery and public validation are complete. Promotion preparation is
tracked in [[features/017-snippet-stable-promotion/checklist]]. The expected normal
candidate is `0.11.0`, subject to release preflight. Normal publication, exact-version
consumer/provenance checks and website adoption require their own evidence after
the main integration.

The promotion PR should carry the implementation and this delivery record together.
Its source guard and all protected checks must pass. After main integration:

1. Follow the successful main push through its dispatcher and native-main publisher.
   Record the planned version, tested/source SHA and publisher run; verify the tag
   against that source rather than against the older beta merge.
2. Verify the exact normal version across all six npm packages and `latest`, while
   confirming the existing beta tag separately. Inspect inventory, native archives,
   dependency pins and main/workflow/source/package provenance.
3. Run exact-version public installation on all three targets and rerun the isolated
   consumer with snippets enabled and `MATE_RELEASE_BRANCH=main`.
4. Adopt the verified normal package set on the website and check production preview
   and deployed behavior. Record that evidence before closing the delivery rollout.

Related: [[features/016-snippet-composition/checklist]], [[features/017-snippet-stable-promotion/checklist]], [[docs/language/mate-spec/05-snippets]], [[docs/language/mate-spec/known-gaps]], [[docs/release/stable-publication]].
