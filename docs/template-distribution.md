# Canonical Starter Distribution

The canonical source is `templates/default` in `getmatedev/templates`. The CLI
ships a versioned copy, including the MIT license and application README.

## Update the bundled copy

1. Commit the intended canonical starter changes in the templates repository.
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
