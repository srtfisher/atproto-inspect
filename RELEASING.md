# Releasing

Releases are **tag-driven**. Pushing a `v*` tag triggers
`.github/workflows/release.yml`, which tests, publishes to npm via **trusted
publishing (OIDC)** — no token — and creates the GitHub release from the
matching `CHANGELOG.md` section. Provenance is generated automatically.

## One-time setup

Trusted publishing is configured per-package, so the package must exist first.

1. **First publish, by hand** (also creates the package on npm):

   ```bash
   npm login
   npm publish --access public
   ```

2. **Configure the trusted publisher** on npmjs.com → the package →
   _Settings → Trusted Publishing → Add_:
   - Provider: **GitHub Actions**
   - Repository: `srtfisher/atproto-inspect`
   - Workflow filename: `release.yml`

That's it — no `NPM_TOKEN` secret. The release workflow already requests the
`id-token: write` permission OIDC needs, and GitHub's built-in token creates the
release. Every release after the first goes through the tag flow below.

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
