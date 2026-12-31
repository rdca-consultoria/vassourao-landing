---
description: Project rules
applyTo: "**"
---

# Agent instructions

## Scope

This is a small static site. Keep solutions in proportion to it, and suggest extra tooling before you add it.

Accounts, secrets, infrastructure and admin (`sudo`) steps belong to the user. Give the exact steps, never ask for a token in chat, and do not sign up for services.

## Linear issues

- Work on a Linear issue gets its own session, even if the user says "spawn an agent". A session started for an issue does that work itself. To hand an issue to a session, use the `brief-issue-session` skill.
- Before you report an issue's work as finished, read the issue and its comments again and compare them with what you did.
- Mark an issue done only when you have observed its "Done when", or the user asks. Comment on what changed from the issue's text.

## Before committing

Run `pnpm check`, then `pnpm test:e2e`. Both must pass.

You can skip `pnpm test:e2e` only if every changed file is one of these, because they cannot change the site or the tests:

- Markdown outside `src/` and `public/`
- `.apm/`, `apm.yml` and `apm.lock.yaml`

If the machine lacks Node, pnpm or the Playwright browsers, run them in the dev container.

## Branches and commits

Work in your own worktree, on a branch from `origin/main`. Title commits and pull requests `type: subject`, and end the title with `(RCA-n)` when there is an issue.

## Handing off work

When you finish work for the user to review, open a draft pull request and give them the link without asking first, so that they can review it on GitHub. If you have open questions that could really change the implementation, ask them before you open it. This does not permit a merge. When the user approves one, use the `land-pull-request` skill.

The user's review is feedback, whether they approve or request changes. If it holds something that a future session should know, record it with the `feedback-flywheel` skill in the same pull request.

## Environment

- Use the Node version in `.nvmrc`.
- Author all agent configuration (instructions, hooks) in `.apm/` and `apm.yml`. After you edit it, run `apm install`, then `apm compile --target agents --single-agents --force-instructions`, and commit the regenerated `AGENTS.md` and `apm.lock.yaml`. `.claude/` and Copilot's folders under `.github/` are generated and gitignored.

## Dev container

`.devcontainer/` has the Node, pnpm and Playwright browser versions that the repository uses. Run these from the root of your checkout or worktree:

```sh
devcontainer up --workspace-folder .
devcontainer exec --workspace-folder . pnpm check
devcontainer exec --workspace-folder . pnpm test:e2e
```

- If `devcontainer` is not found, load nvm first: `. ~/.nvm/nvm.sh`.
- Run Git on the host. In a worktree, Git does not work inside the container.
- After `.devcontainer/`, `.nvmrc`, `package.json` or `pnpm-lock.yaml` changes, add `--remove-existing-container` to `devcontainer up`. This rebuilds the image if a version changed, and installs the packages again.
- Containers run until you remove them. To remove a worktree with its container and image, follow the cleanup steps in the `land-pull-request` skill. Keep the `vassourao-landing-pnpm-store` volume, because all worktrees share it.
- When you change the major version in `.nvmrc`, also change it in both `FROM` lines of the Dockerfile.

## Deploys and CI

- Merging to `main` deploys to production, unless every changed file is in `paths-ignore` in `.github/workflows/deploy.yml`. Pull request checks do not exercise the deploy.
- CI fails on high or critical advisories in production dependencies (`pnpm audit -P --audit-level high`).
- Keep `esbuild` and `workerd` in `allowBuilds` in `pnpm-workspace.yaml`. They are not in the lockfile, but the deploy installs Wrangler, which needs them.

## SonarQube

`.github/workflows/sonar.yml` scans `main` and each pull request that is not a draft, from a fork or from Dependabot. The results are on [SonarQube Cloud](https://sonarcloud.io/project/overview?id=rdca-consultoria_vassourao-landing).

- Before a pull request is merged, wait for the scan of its latest commit and read what Sonar reports. Drafts are not scanned, so mark the pull request ready first.
- Fix the Sonar findings in the files you change, including older ones, and say in the pull request which older ones you fixed. Leave other files alone. If a report is wrong, tell the user instead of suppressing it.
- The quality gate is advice: it must not block a merge or a deploy. If the workflow itself fails, the scan is broken, so tell the user.
- Sonar does not examine the code between the `---` lines of `.astro` files, so a clean report says nothing about it. The project does not measure test coverage.

## Analytics and privacy

- Set the PostHog key only in `deploy.yml`, never in `.env` or another workflow. Only production may send events.
- If you change what PostHog collects, update `src/pages/privacidade.astro` in the same change.
- The nightly job runs `tests/` against production. Tests must intercept all PostHog requests, and tests that expect events must be skipped when `BASE_URL` is set.
