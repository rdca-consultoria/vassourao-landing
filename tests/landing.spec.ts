import { expect, test } from "@playwright/test";

test.describe("vassourão.cc landing page", () => {
	test("should have a title", async ({ page }) => {
		await page.goto("/");
		await expect(page).toHaveTitle(
			"Vassourão Cycling Club | Ciclismo de Estrada em Curitiba",
		);
	});

	test("should have a section about the group", async ({ page }) => {
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: /Quem Somos/ }),
		).toBeVisible();
	});

	test("should have a section about sponsors", async ({ page }) => {
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: /Parceiros e Apoiadores/ }),
		).toBeVisible();
	});

	test("should have a section about its highlights", async ({ page }) => {
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: /Vassourão em Números/ }),
		).toBeVisible();
	});

	test("should have a section about social networks", async ({ page }) => {
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: /Nossas redes sociais/ }),
		).toBeVisible();
		await expect(page.getByText(/@vassourao.ciclismo/)).toBeVisible();
	});

	test("should have apple-touch-icon and theme-color meta", async ({
		page,
	}) => {
		await page.goto("/");
		await expect(page.locator('link[rel="apple-touch-icon"]')).toBeAttached();
		await expect(page.locator('meta[name="theme-color"]')).toBeAttached();
	});

	test("should have favicon link tags in the document head", async ({
		page,
	}) => {
		await page.goto("/");
		await expect(
			page.locator('link[rel="icon"][href="/favicon.svg"]'),
		).toBeAttached();
		await expect(
			page.locator('link[rel="icon"][href="/favicon-32x32.png"]'),
		).toBeAttached();
	});

	test("should have descriptive alt text on all case images", async ({
		page,
	}) => {
		await page.goto("/");
		const images = page.locator("section img");
		const count = await images.count();
		expect(count).toBeGreaterThan(0);
		for (let i = 0; i < count; i++) {
			const alt = await images.nth(i).getAttribute("alt");
			expect(alt).not.toBeNull();
			expect(alt).not.toBe("...");
			expect(alt?.length).toBeGreaterThan(5);
		}
	});

	test("should have consistent description across meta, og, and twitter tags", async ({
		page,
	}) => {
		await page.goto("/");
		const metaDesc = await page
			.locator('meta[name="description"]')
			.getAttribute("content");
		const ogDesc = await page
			.locator('meta[property="og:description"]')
			.getAttribute("content");
		const twitterDesc = await page
			.locator('meta[name="twitter:description"]')
			.getAttribute("content");
		expect(ogDesc).toBe(metaDesc);
		expect(twitterDesc).toBe(metaDesc);
	});

	test("should have og:title matching the page title", async ({ page }) => {
		await page.goto("/");
		const ogTitle = await page
			.locator('meta[property="og:title"]')
			.getAttribute("content");
		await expect(page).toHaveTitle(ogTitle ?? "");
	});

	test("should have aria-hidden on decorative emoji spans", async ({
		page,
	}) => {
		await page.goto("/");
		const hiddenEmojis = page.locator('span[aria-hidden="true"]');
		await expect(hiddenEmojis.first()).toBeAttached();
	});

	test("should have valid JSON-LD structured data", async ({ page }) => {
		await page.goto("/");
		const jsonLd = await page
			.locator('script[type="application/ld+json"]')
			.textContent();
		expect(jsonLd).not.toBeNull();
		const parsed = JSON.parse(jsonLd ?? "");
		expect(parsed["@type"]).toBe("SportsClub");
		expect(parsed.name).toBe("Vassourão Cycling Club");
	});

	test("should have a copyright at the footer", async ({ page }) => {
		await page.goto("/");
		const footerElement = page.getByTestId("copyright-footer");
		await expect(footerElement).toBeAttached();
		await expect(footerElement).toHaveText(/Copyright/);
	});
});
