import type { PostHog } from "posthog-js";

type Consent = "granted" | "denied";

/** Change the version suffix to ask every visitor again, for example after the privacy notice changes. */
const CONSENT_KEY = "vcc-analytics-consent-v1";

const POSTHOG_KEY: string | undefined = import.meta.env.PUBLIC_POSTHOG_KEY;
const POSTHOG_HOST: string | undefined = import.meta.env.PUBLIC_POSTHOG_HOST;

/**
 * Only the deploy workflow sets the key, and only the production address passes the
 * hostname check. `astro dev`, `astro preview` and *.pages.dev never load PostHog.
 */
const isEnabled =
	import.meta.env.PROD &&
	Boolean(POSTHOG_KEY && POSTHOG_HOST) &&
	window.location.hostname === new URL(import.meta.env.SITE).hostname;

let client: Promise<PostHog> | undefined;

export function getConsent(): Consent | null {
	try {
		const value = localStorage.getItem(CONSENT_KEY);
		return value === "granted" || value === "denied" ? value : null;
	} catch {
		return null;
	}
}

function saveConsent(consent: Consent) {
	try {
		localStorage.setItem(CONSENT_KEY, consent);
	} catch {
		// Storage is blocked: the choice lasts until the visitor leaves the page.
	}
}

function removePostHogStorage() {
	try {
		for (const storage of [localStorage, sessionStorage]) {
			for (const key of Object.keys(storage)) {
				if (/^(ph_|__ph_)/.test(key)) storage.removeItem(key);
			}
		}
	} catch {
		// Storage is blocked, so there is nothing to remove.
	}
}

function loadPostHog() {
	if (!isEnabled || !POSTHOG_KEY) return;
	const key = POSTHOG_KEY;

	client ??= import("posthog-js").then(({ default: posthog }) => {
		// The visitor can refuse while the library is still downloading.
		if (getConsent() === "denied") return posthog;
		posthog.init(key, {
			api_host: POSTHOG_HOST,
			defaults: "2026-08-30",
			// Keep identifiers out of cookies, so that removePostHogStorage() removes all of them.
			persistence: "localStorage",
			cross_subdomain_cookie: false,
			// The privacy notice says that these are off.
			disable_session_recording: true,
			disable_surveys: true,
			disable_external_dependency_loading: true,
			// The site has no feature flags, so do not send visitor data to evaluate them.
			advanced_disable_feature_flags: true,
		});
		return posthog;
	});
	client.catch(() => {
		client = undefined;
	});
}

/** Starts PostHog for visitors who accepted before. Removes its data for all others. */
export function startAnalytics() {
	// A refusal in one tab also stops PostHog in the other open tabs.
	window.addEventListener("storage", (event) => {
		if (event.key === CONSENT_KEY && event.newValue === "denied")
			void denyConsent();
	});
	if (getConsent() === "granted") {
		loadPostHog();
	} else {
		removePostHogStorage();
	}
}

export function grantConsent() {
	saveConsent("granted");
	loadPostHog();
}

export async function denyConsent() {
	saveConsent("denied");
	if (client) {
		const posthog = await client.catch(() => undefined);
		if (posthog?.__loaded) {
			posthog.opt_out_capturing();
			// A new page load is the only way to unload the library. startAnalytics()
			// then removes the data that it stored.
			window.location.reload();
			return;
		}
		client = undefined;
	}
	removePostHogStorage();
}
