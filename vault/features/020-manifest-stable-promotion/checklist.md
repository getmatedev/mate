# Component Manifest Stable Promotion

Implementation: [#158](https://github.com/getmatedev/mate/issues/158),
[#159](https://github.com/getmatedev/mate/pull/159).
Branch: `feature/manifest-stable-promotion`.

## Authorized scope

On 2027-01-01 the maintainer requested promotion from the verified beta to main
and validation of the normal publication. Prepare factual release documentation,
integrate it through beta, then promote only beta to main under the existing
protection rules. Verify the actual publisher version, public packages/provenance,
manifest consumer and exact-version platform matrix. No website rollout is included.

The baseline is beta/tag `ae5338f3b554f3187adbc660129b9a3a3c3da623`, version
`0.12.0-beta.1`, with latest `0.11.0`. The expected normal candidate is `0.12.0`;
the release preflight remains authoritative. Source package versions are not edited.

## Preparation checklist

- [x] F0. Initialize the promotion branch and traceability.
  - Created: 2027-01-01T09:24:00Z
  - Commits: `6974edd`.
  - Verify clean source, public beta evidence and absence of an existing promotion PR.
- [x] F1. Record verified beta evidence and update availability documentation.
  - Created: 2027-01-01T09:24:00Z
  - Commits: `957307b`.
  - Remove obsolete unreleased wording using the verified beta, retain conservative
    schema boundaries, and link implementation, release evidence and preparation.
- [x] F2. Validate preparation and complete promotion governance.
  - Created: 2027-01-01T09:24:00Z
  - Commits: `e28fb70`.
  - Run the three mandatory pre-push gates; check documentation links, release
    policy, beta-only main guard and existing protection. Commit-linked completion
    precedes PR creation. Existing CI covers the runtime; package README changes
    intentionally use full validation.
  - Local results: `bun run test:ci` passed 37 unit tests, 12 snapshots and 16
    Storybook browser tests; grammar runtime passed 9 tests; highlighter passed 2;
    CI policy passed 8; release policy passed 38. The beta-to-main guard accepted
    the intended source, and the schema URL exists in the immutable beta tag.

## Delivery follow-through

After preparation: merge its docs PR into beta with green checks, verify that
release planning finds no new candidate, promote beta to main, and follow the
normal publisher. Validate exact-version registry installs, manifest native/WASM/
browser parity, errors/output preservation, signatures and platform reports.
Persist the observed normal release after publication and synchronize latest guidance.

## Progress Log

- 2027-01-01T09:24:00Z — F0 — `6974edd` — Started from verified beta `ae5338f`; main remains
  `fc22790`. #159, post-merge validation, publication and the exact beta matrix all
  passed. Main requires five app-bound checks, fresh results and beta-only promotion.
- 2027-01-01 — F1 — `957307b` — Persisted the verified beta source, publisher,
  consumer/provenance and exact-version matrix. Package documentation now states
  the first published manifest version and uses an immutable schema link.
- 2027-01-01 — F2 — `e28fb70` — Mandatory local gates and release/CI policy tests
  passed. Preparation is complete; integration and normal-publication verification
  follow through the protected beta-to-main route.

Related: [[features/019-component-manifest/checklist]], [[docs/language/component-manifest]], [[docs/release/component-manifest-validation]], [[docs/release/stable-publication]].
