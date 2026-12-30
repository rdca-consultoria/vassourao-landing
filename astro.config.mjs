// @ts-check

import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
	site: "https://vassourao.cc",
	vite: {
		plugins: [tailwindcss()],
	},

	integrations: [sitemap()],

	// The toolbar covers the footer and blocks clicks there, so playwright.config.ts turns it off.
	devToolbar: { enabled: process.env.DISABLE_DEV_TOOLBAR !== "1" },
});
