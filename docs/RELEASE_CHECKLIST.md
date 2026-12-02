# Release checklist — editable.ts

See [publish.md](./publish.md) for the complete pnpm, Changesets, and npm Trusted Publishing workflow.

## Feature or fix pull request

- [ ] The change is covered by tests where appropriate
- [ ] `pnpm verify` passes
- [ ] `pnpm test:e2e` passes for browser-facing changes
- [ ] A changeset was added with `pnpm changeset` for user-facing changes
- [ ] The changeset selects the correct semver bump and contains useful release notes

## Release pull request

- [ ] The automated Changesets release PR has green CI
- [ ] `package.json`, `CHANGELOG.md`, and `pnpm-lock.yaml` contain the expected updates
- [ ] The resulting version does not already exist on npm
- [ ] The release PR is approved and merged

## Automated publish

- [ ] The `Release` workflow completes successfully
- [ ] The expected Git tag and GitHub Release were created
- [ ] The package version appears on [npm](https://www.npmjs.com/package/editable.ts)
- [ ] npm displays provenance for the release
- [ ] The GitHub Pages demo still deploys successfully

## One-time configuration

- [ ] `BOT_TOKEN` is available to `kamod-ch/editable.ts`
- [ ] npm Trusted Publisher is configured for `kamod-ch/editable.ts` and `release.yml`
- [ ] GitHub Actions may create pull requests

## Rollback

Do not republish an existing version. Deprecate a bad version and release a new patch:

```bash
npm deprecate editable.ts@<version> "reason"
pnpm changeset
```
