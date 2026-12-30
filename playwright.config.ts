import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";
import { PRODUCTION_BUILD_URL, TEST_POSTHOG_KEY } from "./tests/analytics";

const envSettings = {
	baseUrl: process.env.BASE_URL ?? "http://localhost:4321/",
	enableDevServer: process.env.BASE_URL === undefined,
	isCI: process.env.CI !== undefined,
};

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
	testDir: "./tests",
	/* Run tests in files in parallel */
	fullyParallel: true,
	/* Fail the build on CI if you accidentally left test.only in the source code. */
	forbidOnly: !!process.env.CI,
	/* Retry on CI only */
	retries: envSettings.isCI ? 2 : 0,
	/* Opt out of parallel tests on CI. */
	workers: envSettings.isCI ? 1 : undefined,
	/* Reporter to use. See https://playwright.dev/docs/test-reporters */
	reporter: "list",
	/* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
	use: {
		/* Base URL to use in actions like `await page.goto('')`. */
		baseURL: envSettings.baseUrl,

		/* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
		trace: "on-first-retry",
	},

	/* Configure projects for major browsers */
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] },
		},
		{
			name: "webkit",
			use: { ...devices["Desktop Safari"] },
		},
		/* Test against mobile viewports. */
		{
			name: "Mobile Chrome",
			use: { ...devices["Pixel 5"] },
		},
	],

	/*
    Run your local dev server before starting the tests
    Only if BASE_URL isn't set
    */

	webServer: envSettings.enableDevServer
		? [
				{
					command: "pnpm dev",
					timeout: 120 * 1000,
					/* Astro moves the dev server to the background when an AI agent runs it,
				   which Playwright reports as an early exit. This keeps it in the foreground. */
					env: {
						ASTRO_DEV_BACKGROUND: "1",
						DISABLE_DEV_TOOLBAR: "1",
						/* Coverage comes only from the production build below. */
						COVERAGE: "",
					},
					url: envSettings.baseUrl,
					reuseExistingServer: !envSettings.isCI,
				},
				{
					/* The same build as the deploy, but with a key that does not exist in PostHog. */
					command:
						"pnpm build --outDir dist-e2e && pnpm preview --outDir dist-e2e --port 4322",
					timeout: 120 * 1000,
					env: {
						ASTRO_DEV_BACKGROUND: "1",
						PUBLIC_POSTHOG_KEY: TEST_POSTHOG_KEY,
						PUBLIC_POSTHOG_HOST: "https://us.i.posthog.com",
					},
					url: PRODUCTION_BUILD_URL,
					reuseExistingServer: false,
				},
			]
		: undefined,
});
