import { expect, type Page, test } from "@playwright/test";
import {
	hideAutomation,
	interceptPostHog,
	PRODUCTION_BUILD_URL,
	PRODUCTION_URL,
	serveProductionBuild,
} from "./analytics";
import { saveCoverage, startCoverage } from "./coverage";

const banner = (page: Page) =>
	page.getByRole("region", { name: "Sua privacidade" });
const accept = (page: Page) =>
	banner(page).getByRole("button", { name: "Aceitar" });
const refuse = (page: Page) =>
	banner(page).getByRole("button", { name: "Recusar" });
const preferences = (page: Page) =>
	page.getByRole("button", { name: "Preferências de privacidade" });

const postHogStorage = (page: Page) =>
	page.evaluate(() =>
		[...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter(
			(key) => /posthog|^_*ph_/.test(key),
		),
	);

let postHog: Awaited<ReturnType<typeof interceptPostHog>>;

test.beforeEach(async ({ context }) => {
	postHog = await interceptPostHog(context);
	await startCoverage(context);
});

// Requests can still be in progress when a test ends. Close the page first, so that
// nothing reaches PostHog after the interception stops.
test.afterEach(async ({ page, context }) => {
	await saveCoverage(page);
	await page.close();
	await context.unrouteAll({ behavior: "ignoreErrors" });
});

test.describe("privacy banner", () => {
	test.beforeEach(({ context }) => serveProductionBuild(context));

	test("should offer both choices and a link to the notice", async ({
		page,
	}) => {
		await page.goto(PRODUCTION_URL);
		await expect(accept(page)).toBeVisible();
		await expect(refuse(page)).toBeVisible();
		await banner(page).getByRole("link", { name: "Saiba mais" }).click();
		await expect(
			page.getByRole("heading", { name: "Privacidade", exact: true }),
		).toBeVisible();
	});

	for (const [name, choose] of [
		["accept", accept],
		["refuse", refuse],
	] as const) {
		test(`should remember the choice to ${name}`, async ({ page }) => {
			await page.goto(PRODUCTION_URL);
			await choose(page).click();
			await expect(banner(page)).toBeHidden();
			await page.reload();
			await expect(preferences(page)).toBeVisible();
			await expect(banner(page)).toBeHidden();
		});
	}

	test("should open again from the footer", async ({ page }) => {
		await page.goto(PRODUCTION_URL);
		await refuse(page).click();
		await preferences(page).click();
		await expect(banner(page)).toBeFocused();
		await accept(page).click();
		await expect(banner(page)).toBeHidden();
		await expect(preferences(page)).toBeFocused();
	});
});

test.describe("PostHog in production", () => {
	test.beforeEach(({ context }) => serveProductionBuild(context));

	test("should not load before a choice or after a refusal", async ({
		page,
	}) => {
		await page.goto(PRODUCTION_URL);
		await expect(banner(page)).toBeVisible();
		await page.waitForLoadState("networkidle");
		expect(postHog.requests).toEqual([]);
		expect(await postHogStorage(page)).toEqual([]);

		await refuse(page).click();
		await page.reload({ waitUntil: "networkidle" });
		expect(postHog.requests).toEqual([]);
		expect(await postHogStorage(page)).toEqual([]);
	});
});

test.describe("PostHog events", () => {
	test.skip(
		Boolean(process.env.BASE_URL),
		"These tests must not run with the real PostHog key",
	);

	test.beforeEach(async ({ context }) => {
		await serveProductionBuild(context);
		await hideAutomation(context);
	});

	test("should send page views and clicks after the visitor accepts, without cookies", async ({
		page,
		context,
	}) => {
		await page.goto(PRODUCTION_URL);
		await accept(page).click();
		await expect.poll(() => postHog.events).toContain("$pageview");
		expect(await postHogStorage(page)).not.toEqual([]);
		expect(await context.cookies()).toEqual([]);

		await preferences(page).click();
		await expect.poll(() => postHog.events).toContain("$autocapture");

		postHog.events.length = 0;
		await page.reload();
		await expect.poll(() => postHog.events).toContain("$pageview");
	});

	test("should stop and remove its data when the visitor changes to refuse", async ({
		page,
	}) => {
		await page.goto(PRODUCTION_URL);
		await accept(page).click();
		await expect.poll(() => postHog.events).toContain("$pageview");

		await preferences(page).click();
		const reloaded = page.waitForEvent("load");
		await refuse(page).click();
		await reloaded;
		await expect.poll(() => postHogStorage(page)).toEqual([]);

		postHog.requests.length = 0;
		await page.reload({ waitUntil: "networkidle" });
		await preferences(page).click();
		expect(postHog.requests).toEqual([]);
		expect(await postHogStorage(page)).toEqual([]);
	});
});

test.describe("PostHog outside production", () => {
	test.skip(
		Boolean(process.env.BASE_URL),
		"These tests need the local servers",
	);

	for (const [name, url] of [
		["the development server", "/"],
		["a production build at another address", PRODUCTION_BUILD_URL],
	] as const) {
		test(`should not load on ${name}`, async ({ page }) => {
			await page.goto(url);
			await accept(page).click();
			await page.reload();
			await page.waitForLoadState("networkidle");
			expect(postHog.requests).toEqual([]);
			expect(await postHogStorage(page)).toEqual([]);
		});
	}
});
