import { defineConfig } from "i18n-lens";

export default defineConfig({
	adapter: "formatjs",
	sourceLocale: "en",
	locales: ["en", "fr"],
	translations: "./locales/{{locale}}.json",
	include: ["src/**/*.{ts,tsx}"],
	rules: {
		"hardcoded-text": "warning",
		"unused-translation": "warning",
	},
});
