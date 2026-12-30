# Vassourão Cycling Club landing page

This repository contains the landing page of the Vassourão Cycling Club, a road cycling club in Curitiba, Brazil.
The site is live at <https://vassourao.cc>. The text on the site is in Portuguese.

The site uses [Astro](https://docs.astro.build) and [Tailwind CSS](https://tailwindcss.com/docs).

## Local setup

You need:

- The Node.js version in [`.nvmrc`](.nvmrc)
- [pnpm](https://pnpm.io/installation)

1. Install the dependencies:

   ```sh
   pnpm install
   ```

2. Start the development server:

   ```sh
   pnpm dev
   ```

3. Open <http://localhost:4321>.

### Dev container

As an alternative, use the [dev container](https://containers.dev) in [`.devcontainer/`](.devcontainer). It has Node.js, pnpm and the test browsers. With Docker and the [Dev Container CLI](https://github.com/devcontainers/cli):

```sh
devcontainer up --workspace-folder .
devcontainer exec --workspace-folder . pnpm test:e2e
```

## Agent setup

[APM](https://microsoft.github.io/apm/) generates the configuration for AI coding agents from [`.apm/`](.apm) and [`apm.yml`](apm.yml). The files in `.claude/` and in Copilot's folders under `.github/` are not in git.

After you clone the repository, generate the files:

```sh
apm install
```

[`AGENTS.md`](AGENTS.md) is generated too, and is in git. After you edit `.apm/instructions/`, regenerate it:

```sh
apm compile --target agents --single-agents --force-instructions
```

## Checks and tests

Before you commit, run these commands. Both must pass.

```sh
pnpm check
```

```sh
pnpm test:e2e
```

If you changed only Markdown outside `src/` and `public/`, or the agent setup (`.apm/`, `apm.yml` and `apm.lock.yaml`), you can skip `pnpm test:e2e`.

`pnpm check` examines the code style and format. To correct problems automatically, run `pnpm check:fix`.

`pnpm test:e2e` runs the [Playwright](https://playwright.dev) tests. Before the first run, install the test browsers:

```sh
pnpm test:setup
```

## Environment variables

You do not need environment variables for local development.

To set a variable on your computer, copy `.env.sample` to `.env`. Then remove the lines that you do not need. Do not commit `.env`.

| Variable                | Use                                                                                                    |
| :---------------------- | :----------------------------------------------------------------------------------------------------- |
| `BASE_URL`              | The address of the site that the tests examine. If you do not set it, the tests use your local server. |
| `CLOUDFLARE_ACCOUNT_ID` | The Cloudflare account for deployment.                                                                 |
| `CLOUDFLARE_API_TOKEN`  | A token that can edit Cloudflare Pages.                                                                |

The deployment reads the two Cloudflare values from GitHub secrets, not from `.env`.

## Analytics and privacy

The site uses [PostHog](https://posthog.com/docs) to measure how visitors use it. PostHog loads only if all these conditions are true:

- The visitor accepted the privacy banner.
- The build has `PUBLIC_POSTHOG_KEY` and `PUBLIC_POSTHOG_HOST`. Only the build step in [`deploy.yml`](.github/workflows/deploy.yml) sets them.
- The page is open at `vassourao.cc`.

Thus the development server, local builds and `pages.dev` addresses do not send data to PostHog. The tests intercept all requests to PostHog.

[`src/scripts/analytics.ts`](src/scripts/analytics.ts) contains these rules and the PostHog settings. If you change what it collects, also change the [privacy notice](src/pages/privacidade.astro). To ask all visitors for consent again, change the version in `CONSENT_KEY`.

## Deployment

A push to `main` publishes the site to Cloudflare Pages.
A push does not publish the site if all changed files are in the `paths-ignore` list of [`deploy.yml`](.github/workflows/deploy.yml).

Each pull request to `main` runs a dependency audit, a build, `pnpm check` and the Playwright tests. If only documentation or the agent setup changed, it runs only `pnpm check`.

A [separate workflow](.github/workflows/sonar.yml) scans the code with [SonarQube Cloud](https://sonarcloud.io/project/overview?id=rdca-consultoria_vassourao-landing), for each push to `main` and each pull request that is not a draft, from a fork or from Dependabot. Its results do not block a merge or a deployment. SonarQube has no full support for Astro: it does not examine the code between the `---` lines of `.astro` files.

Each night, a [scheduled job](.github/workflows/ping-prod.yml) runs the Playwright tests against <https://vassourao.cc>.
