# Stable Publication

## Approved scope

What: The maintainer approved implementing latest publication before props (#88),
with 0.9.0 as the first expected normal release, pending configured release analysis.
The scoped build exception includes Mate, website, and templates.

Why: npm latest still points to 0.8.0 while the internally validated baseline is
available as 0.9.0-beta.5. A normal 0.x release distributes that baseline while the
language's public contract continues to evolve before 1.0.

Where: [#129](https://github.com/getmatedev/mate/issues/129), `docs/releasing.md`,
`.github/workflows/release.yml`, `.releaserc.json`, and `scripts/release/`.

## Release-source decision

What: Both beta and main use native workflow_dispatch publisher identities. Main
accepts normal versions for latest; beta accepts only beta prereleases. A release
must still refer to the current, tested checkout. An optional expected-version
input protects the first approved candidate, and publication must match its plan.

Why: OIDC provenance must describe the real workflow/ref/source. Rewriting GitHub
identity variables cannot change the signed source, and branch/channel confusion
must fail before builds or registry mutations.

Learned: The source is rechecked against the remote branch after artifact builds,
and the publisher must receive the preflight's version. Real local-remote regression
tests reject a head that advanced during builds, while preparation/publication
subprocess tests reject candidate drift before package or registry I/O. Strict
commit/version validation also rejects zero SHAs and trailing newlines.

## Protected-main metadata decision

What: Release preparation updates package versions and starter dependencies in the
build workspace. GitHub tags, release notes, inventory, and immutable package assets
record publication; the release pipeline does not push version/changelog commits
to source branches. Existing source manifests and CHANGELOG remain source/history,
not an authoritative indication of the newest published package version.

Why: Main requires PRs and CI with administrator enforcement. Removing the git and
changelog release plugins avoids a direct source push without weakening protection.
Keeping this behavior consistent across beta/main also avoids merge-only version
commits between channels. Package files are synchronized before npm pack validation.

## First-release rollout

1. Integrate and test native-main publishing while automatic dispatch stays beta-only.
2. Dispatch the successful main source with dry_run=false and expected_version=0.9.0.
   Analysis must confirm that candidate before artifact builds or publication.
3. Verify registry/native/WASM/starter contents, provenance, and clean installation
   on all three advertised targets.
4. Enable automatic main dispatch, then update CI/onboarding and the deployed
   website to the verified stable version. Validate compatible starter behavior.

Each stage requires recorded evidence; a dry run alone is not publication proof.
The initial build authorization is recorded in #129 and the global agent rules.

Implementation `cab8913` passed 38 release tests (including five real configured
analysis scenarios), 8 CI-policy tests, artifact packaging smoke, and the three
mandatory local gates. Native-main publication and public artifacts remain pending
integration and are not claimed from fixture results.

Related: [[features/011-stable-publication/checklist]], [[docs/release/public-alpha]], [[docs/release/ci-efficiency]].
