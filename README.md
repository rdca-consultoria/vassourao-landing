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

## Agent setup

[APM](https://microsoft.github.io/apm/) generates the configuration for AI coding agents from [`.apm/`](.apm) and [`apm.yml`](apm.yml). The files in `.claude/` and in Copilot's folders under `.github/` are not in git.

After you clone the repository, read the `lifecycle` commands in `apm.yml`. Then allow them to run and generate the files:

```sh
apm lifecycle trust
```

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

## Deployment

A push to `main` publishes the site to Cloudflare Pages.
A push does not publish the site if all changed files are in the `paths-ignore` list of [`deploy.yml`](.github/workflows/deploy.yml).

Each pull request to `main` runs a dependency audit, a build, `pnpm check` and the Playwright tests.

Each night, a [scheduled job](.github/workflows/ping-prod.yml) runs the Playwright tests against <https://vassourao.cc>.
