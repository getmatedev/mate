# Props Beta Validation

## Publication and integrity

`0.10.0-beta.1` was published by native-beta
[52727153735](https://github.com/getmatedev/mate/actions/runs/52727153735), attempt 1,
from `a21c73293f79b22a70560e2af693c58b8a3d8887`. The tag and beta head matched.
All six packages expose beta `0.10.0-beta.1` and latest `0.9.0`, with matching
internal dependencies and public entrypoint files.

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

## Promotion blocker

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

Next: [[features/014-starter-asi-compatibility/checklist]]. Integrate the corrective
PR, publish a new beta, and repeat exact-version public installation before
opening the beta-to-main promotion PR.

The scanner repair now passes local native, WASM and browser tests against the
unchanged starter, along with the full required gates. This does not change the
validation status of the already published beta.

Related: [[docs/release/stable-publication]], [[docs/language/mate-spec/known-gaps]], [[features/014-starter-asi-compatibility/checklist]].
