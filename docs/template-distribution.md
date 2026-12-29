# Canonical Starter Distribution

The canonical source is `templates/default` in `getmatedev/templates`. The CLI
ships a versioned copy, including the MIT license and application README.

The templates repository release [v1.0.0](https://github.com/getmatedev/templates/releases/tag/v1.0.0)
contains default starter **0.1.1**, tested with Mate **0.9.0-beta.2**. Its published
manifest identifies source revision `95d69afd7232b5a94667f1166ba2d36f9d3edc3c`.
Repository release tags and individual starter versions are separate identifiers.

Mate CLI [0.9.0](https://github.com/getmatedev/mate/releases/tag/v0.9.0)
publishes this starter snapshot. The downloaded CLI's ten starter file digests
match the canonical provenance, and its generated dependency targets the same
Mate version. Public create/dev/HMR/build/preview checks passed on all three targets
in [run 52449800871](https://github.com/getmatedev/mate/actions/runs/52449800871).
The canonical template also passed MATE_VERSION=0.9.0 compatibility in
[run 52449801306](https://github.com/getmatedev/templates/actions/runs/52449801306).
These additional results preserve the original 0.1.1 archive and its provenance.

## Update the bundled copy

1. Publish and verify the intended canonical starter release, then check out the source revision recorded in its manifest.
2. From the Mate repository, run:

```bash
bun run --filter @getmate/mate sync:template-source --source /path/to/templates
bun run --filter @getmate/mate check:template-source --source /path/to/templates
bun run --filter @getmate/mate check:template-versions
```

The source path is the repository root. The synchronization command records the
template version, compatibility range, exact commit, and file digests in the
bundled `source.json`. Only regular tracked starter files are copied.

The intentional transformation is injection of the current `@getmate/mate`
dependency into `package.json`. Digest normalization excludes that dependency
while continuing to detect other metadata and source changes.

`check:template-source` checks the bundled copy against recorded digests. CI also
checks out the recorded canonical revision and compares against that source.
The referenced commit must therefore be pushed and anonymously accessible before
the corresponding Mate change is integrated.

`prepack` synchronizes the injected dependency and rejects starter drift. The
release inventory includes the same canonical provenance. Template release tags
and compatibility evidence are recorded in the public-alpha coordinator.
