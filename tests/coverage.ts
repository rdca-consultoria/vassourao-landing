import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import type { BrowserContext, Page } from "@playwright/test";

/**
 * `pnpm test:coverage` sets this. It also makes astro.config.mjs add Istanbul's counters to
 * the test build. Chromium's own coverage is not usable here: it loses the counts of a page
 * that reloads, and the site reloads when a visitor withdraws consent.
 */
const isCoverageEnabled = process.env.COVERAGE === "1";

/** `nyc report` reads this folder. */
const OUTPUT_DIR = ".nyc_output";

/** Keeps the counters when a page reloads or opens another page of the site. */
export async function startCoverage(context: BrowserContext) {
	if (!isCoverageEnabled) return;
	await context.addInitScript(() => {
		const saved = sessionStorage.getItem("coverage");
		if (saved) Reflect.set(window, "__coverage__", JSON.parse(saved));
		window.addEventListener("pagehide", () => {
			const counters = Reflect.get(window, "__coverage__");
			if (counters)
				sessionStorage.setItem("coverage", JSON.stringify(counters));
		});
	});
}

/** Call this before the page closes. */
export async function saveCoverage(page: Page) {
	if (!isCoverageEnabled) return;
	const counters = await page.evaluate(() =>
		JSON.stringify(Reflect.get(window, "__coverage__")),
	);
	// The development server has no counters.
	if (!counters) return;
	await mkdir(OUTPUT_DIR, { recursive: true });
	await writeFile(`${OUTPUT_DIR}/${randomUUID()}.json`, counters);
}
