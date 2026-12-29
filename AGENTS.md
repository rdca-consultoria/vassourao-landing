# Agent instructions

## Before committing

Run `pnpm check`, then `pnpm test:e2e`. Both must pass.

## Environment

- Use the Node version in `.nvmrc`.
- Edit agent hooks and rules in `.apm/`, then run `apm install` and commit what it generates. The `attribution` key in `.claude/settings.json` is maintained by hand.

## Deploys and CI

- Merging to `main` deploys to production, unless every changed file is in `paths-ignore` in `.github/workflows/deploy.yml`. Pull request checks do not exercise the deploy.
- CI fails on high or critical advisories in production dependencies (`pnpm audit -P --audit-level high`).
- Keep `esbuild` and `workerd` in `allowBuilds` in `pnpm-workspace.yaml`. They are not in the lockfile, but the deploy installs Wrangler, which needs them.
