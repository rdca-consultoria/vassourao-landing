// @ts-check

import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Only `pnpm test:coverage` sets this. The deploy must not, because it adds counters to the
// site's scripts and publishes their source maps. See tests/coverage.ts.
const isCoverageBuild = process.env.COVERAGE === "1";
const coveragePlugins = isCoverageBuild
	? [
			(await import("vite-plugin-istanbul")).default({
				include: "src/**/*.ts",
				forceBuildInstrument: true,
			}),
		]
	: [];

// https://astro.build/config
export default defineConfig({
	site: "https://vassourao.cc",
	vite: {
		plugins: [tailwindcss(), ...coveragePlugins],
		build: { sourcemap: isCoverageBuild },
	},

	integrations: [sitemap()],

	// The toolbar covers the footer and blocks clicks there, so playwright.config.ts turns it off.
	devToolbar: { enabled: process.env.DISABLE_DEV_TOOLBAR !== "1" },
});
