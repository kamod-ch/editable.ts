# Publishing editable.ts to npm

This repository uses **pnpm**, [Changesets](https://github.com/changesets/changesets), and npm Trusted Publishing (OIDC). The release job is provided by the reusable Kamod workflow referenced from `.github/workflows/release.yml`.

No long-lived `NPM_TOKEN` is required.

## One-time npm setup

Configure the existing [`editable.ts`](https://www.npmjs.com/package/editable.ts) package with this GitHub Actions trusted publisher:

- **Organization or user:** `kamod-ch`
- **Repository:** `editable.ts`
- **Workflow filename:** `release.yml`
- **Environment:** leave empty unless the workflow is later assigned to an environment

The package remains unscoped and public. Moving the GitHub repository does not rename the npm package.

## Required GitHub configuration

- `BOT_TOKEN` must be available to the repository and accepted by the reusable release workflow.
- Actions must have permission to create pull requests.
- The release job requires `contents: write`, `pull-requests: write`, and `id-token: write`.

## Development workflow

For every user-facing change, add a changeset in the same pull request:

```bash
pnpm changeset
```

Choose the appropriate semver bump and describe the change for the changelog. Internal-only changes such as CI or documentation normally do not require a changeset.

Before merging:

```bash
pnpm install --frozen-lockfile
pnpm verify
pnpm exec playwright install chromium firefox webkit
pnpm test:e2e
```

## Automated release process

1. A feature or fix containing one or more `.changeset/*.md` files is merged into `main`.
2. `.github/workflows/release.yml` invokes the central Kamod release workflow.
3. Changesets creates or updates a release pull request containing the version bump and changelog updates.
4. Review and merge the release pull request.
5. The next release workflow run executes `pnpm changeset publish`.
6. Changesets publishes `editable.ts` to npm.
7. The `ensure-github-release` job verifies the published npm version and idempotently creates any missing `v<version>` Git tag and GitHub Release.
8. npm records provenance through GitHub OIDC.

Do not manually edit the package version, create release tags, or run `npm publish` for the normal release flow.

## Useful commands

```bash
pnpm changeset             # add release metadata
pnpm changeset status      # inspect pending releases
pnpm verify                # full quality and package validation
pnpm pack:check            # inspect the publish file list
pnpm changeset version     # performed by automation; do not normally run locally
pnpm changeset publish     # performed by automation; do not normally run locally
```

## What `pnpm verify` covers

- source and test typechecking
- unit tests and coverage thresholds
- lint and formatting
- unused dependency/file checks
- build and package consumer validation
- publint and `@arethetypeswrong/cli`
- tarball dry-run
- bundle size limits

E2E tests run separately in CI across Chromium, Firefox, and WebKit.

## GitHub Pages

The live demo at [kamod-ch.github.io/editable.ts/examples/](https://kamod-ch.github.io/editable.ts/examples/) is built by `.github/workflows/pages.yml` on pushes to `main`.

## Troubleshooting

- **`No pnpm version is specified`:** Confirm `package.json` contains the committed `packageManager` field.
- **No release PR appears:** Confirm the merged change contains a `.changeset/*.md` file and `BOT_TOKEN` is available.
- **Publish returns 403:** Check the npm Trusted Publisher owner, repository, and `release.yml` filename.
- **OIDC/provenance failure:** Confirm the release job has `id-token: write`.
- **Missing tag or GitHub Release:** Rerun the Release workflow. The idempotent `ensure-github-release` job recreates missing release metadata once the version is visible on npm.
- **Version already exists:** Never republish the same version. Add a new patch changeset and release forward.
