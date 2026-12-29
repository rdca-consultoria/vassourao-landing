---
description: Project rules
applyTo: "**"
---

# Agent instructions

## Before committing

Run `pnpm check`, then `pnpm test:e2e`. Both must pass.

## Environment

- Use the Node version in `.nvmrc`.
- Author all agent configuration (instructions, hooks, settings) in `.apm/` and `apm.yml`. After you edit it, run `apm install`, then `apm compile --target agents --single-agents --force-instructions`, and commit the regenerated `AGENTS.md` and `apm.lock.yaml`. `.claude/` and Copilot's folders under `.github/` are generated and gitignored.

## Deploys and CI

- Merging to `main` deploys to production, unless every changed file is in `paths-ignore` in `.github/workflows/deploy.yml`. Pull request checks do not exercise the deploy.
- CI fails on high or critical advisories in production dependencies (`pnpm audit -P --audit-level high`).
- Keep `esbuild` and `workerd` in `allowBuilds` in `pnpm-workspace.yaml`. They are not in the lockfile, but the deploy installs Wrangler, which needs them.
