# Releasing

Releases are **tag-driven**. Pushing a `v*` tag triggers
`.github/workflows/release.yml`, which tests, publishes to npm (with
provenance), and creates the GitHub release from the matching `CHANGELOG.md`
section.

## One-time setup

1. Create an **npm automation token** (npmjs.com → Access Tokens → Generate →
   _Automation_).
2. Add it to the repo as a secret named **`NPM_TOKEN`**
   (`gh secret set NPM_TOKEN`).

That's it — GitHub's built-in token handles creating the release, and npm
provenance uses the workflow's OIDC identity.

### First publish

The `v0.1.0` tag was created before this workflow existed, so publish the
current version once by hand:

```bash
npm login
npm publish --access public
```

Every release after that goes through the tag flow below.

## Cutting a release

1. Add a section to `CHANGELOG.md` for the new version, e.g.:

   ```markdown
   ## [0.2.0] - 2026-08-01

   ### Added
   - ...
   ```

2. Commit it:

   ```bash
   git commit -am "Changelog for 0.2.0"
   ```

3. Bump the version, which tags and pushes (pick the matching bump):

   ```bash
   npm run release:minor   # 0.1.0 -> 0.2.0  (also: release:patch / release:major)
   ```

`npm version` bumps `package.json`, commits, and creates the `vX.Y.Z` tag;
`--follow-tags` pushes it. CI takes over from there.

> Keep the CHANGELOG version and the bump in sync — `release:minor` must match
> the `## [x.y.z]` header you wrote, since the release notes are extracted from
> it.
