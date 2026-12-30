import { gunzipSync } from "node:zlib";
import type { BrowserContext, Request } from "@playwright/test";

export const PRODUCTION_URL = "https://vassourao.cc";
export const PRODUCTION_BUILD_URL = "http://localhost:4322/";
export const TEST_POSTHOG_KEY = "phc_e2e_test_key_that_does_not_exist";

/** The part of the project's remote configuration that click capture waits for. */
const REMOTE_CONFIG = {
	autocapture_opt_out: false,
	supportedCompression: ["gzip", "gzip-js"],
};

function eventNames(request: Request): string[] {
	const body = request.postDataBuffer();
	if (!body || !/\/e\//.test(request.url())) return [];
	const isGzip = body[0] === 0x1f && body[1] === 0x8b;
	const data = JSON.parse((isGzip ? gunzipSync(body) : body).toString());
	return [data.batch ?? data]
		.flat()
		.map(({ event }: { event: string }) => event);
}

/**
 * Answers all requests to PostHog locally, and records their addresses and events.
 * No test may send data to PostHog, because the nightly job runs against production.
 * Playwright does not reliably intercept beacons from a page that closes, so they are discarded.
 */
export async function interceptPostHog(context: BrowserContext) {
	const postHog = { requests: [] as string[], events: [] as string[] };
	await context.addInitScript(() => {
		Navigator.prototype.sendBeacon = () => true;
	});
	await context.route(/^https:\/\/([^/]+\.)?posthog\.com\//, (route) => {
		postHog.requests.push(route.request().url());
		postHog.events.push(...eventNames(route.request()));
		return route.fulfill({
			status: 200,
			contentType: "application/json",
			headers: { "access-control-allow-origin": "*" },
			body: JSON.stringify(REMOTE_CONFIG),
		});
	});
	return postHog;
}

/** Shows the local production build at the production address, unless the tests run against production. */
export async function serveProductionBuild(context: BrowserContext) {
	if (process.env.BASE_URL) return;
	await context.route(`${PRODUCTION_URL}/**`, async (route) => {
		const { pathname, search } = new URL(route.request().url());
		const response = await route.fetch({
			url: new URL(pathname + search, PRODUCTION_BUILD_URL).href,
		});
		await route.fulfill({ response });
	});
}

/**
 * PostHog ignores automated browsers, so tests that expect events must look like a person.
 * Do not use this against production: there, that filter also keeps test data out of PostHog.
 */
export async function hideAutomation(context: BrowserContext) {
	await context.addInitScript(() => {
		Object.defineProperty(Navigator.prototype, "webdriver", {
			get: () => false,
		});
		// Headless Chromium also names itself in these two properties.
		const userAgent = navigator.userAgent.replace("HeadlessChrome", "Chrome");
		Object.defineProperty(Navigator.prototype, "userAgent", {
			get: () => userAgent,
		});
		Object.defineProperty(Navigator.prototype, "userAgentData", {
			get: () => undefined,
		});
	});
}
