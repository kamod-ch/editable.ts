# Contributing to editable.ts

Thank you for your interest in contributing!

## Development setup

```bash
git clone https://github.com/kamod-ch/editable.ts.git
cd editable.ts
corepack enable
pnpm install
```

Requirements: Node.js >= 22 and pnpm >= 12 (see `.nvmrc` and `packageManager`).

## Commands

```bash
pnpm dev          # Demo app (Vite dev server)
pnpm test         # Vitest + lint + format check
pnpm typecheck    # tsc for src/ and spec/ (no emit)
pnpm test:watch   # Vitest in watch mode
pnpm test:coverage
pnpm test:e2e     # Playwright browser tests (examples/e2e-editor-flows.html)
pnpm lint         # oxlint
pnpm format       # oxfmt (auto-format)
pnpm build        # TypeScript → lib/, bundle → dist/, demo → examples/dist/
pnpm validate:package  # build + consumer type tests + publint + @arethetypeswrong/cli
pnpm pack:check   # pnpm pack --dry-run (publish file list)
pnpm capture:readme  # Regenerate README demo GIF (needs: pnpm exec playwright install chromium)
pnpm changeset    # Describe a user-facing change for the next release
```

## Pull request guidelines

1. **Focus** — One logical change per PR (feature, fix, or docs).
2. **Tests** — Add or update Vitest specs in `spec/` for behavior changes.
3. **Lint/format/typecheck** — `pnpm test` runs lint and format checks; run `pnpm typecheck` before pushing.
4. **Changeset** — Add a changeset with `pnpm changeset` for user-facing changes.
5. **Docs** — Update README or `docs/` when changing public API or exports.
6. **No drive-by refactors** — Keep diffs minimal and scoped.

## Code style

- TypeScript strict mode; match existing module layout under `src/`
- Use existing patterns (`eventable`, `dispatcher`, typed events in `event-types.ts`)
- Prefer native DOM utilities over new dependencies

## Reporting issues

Use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.yml) and include browser, reproduction steps, and expected behavior.

For migration questions from editable.js, see [docs/MIGRATION.md](docs/MIGRATION.md).

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
