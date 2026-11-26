import { describe, expect, it } from "vitest";
import { missingTranslation } from "./missingTranslation";

describe("missingTranslation", () => {
	it("reports keys present in the source catalog but missing from another locale", () => {
		const findings = missingTranslation({
			severity: "error",
			sourceLocale: "en",
			locales: ["en", "fr"],
			translations: "./locales/{{locale}}.json",
			catalogs: {
				en: { "checkout.confirm": "Confirm", greeting: "Hello" },
				fr: { greeting: "Bonjour" },
			},
		});

		expect(findings).toEqual([
			{
				severity: "error",
				ruleId: "missing-translation",
				message: 'Missing key: "checkout.confirm"',
				location: { file: "./locales/fr.json" },
			},
		]);
	});

	it("treats a missing locale catalog as empty", () => {
		const findings = missingTranslation({
			severity: "warning",
			sourceLocale: "en",
			locales: ["en", "ar"],
			translations: "./i18n/{{locale}}.json",
			catalogs: {
				en: { title: "Title" },
			},
		});

		expect(findings).toEqual([
			{
				severity: "warning",
				ruleId: "missing-translation",
				message: 'Missing key: "title"',
				location: { file: "./i18n/ar.json" },
			},
		]);
	});

	it("returns no findings when every source key exists in all locales", () => {
		const findings = missingTranslation({
			severity: "error",
			sourceLocale: "en",
			locales: ["en", "fr"],
			translations: "./locales/{{locale}}.json",
			catalogs: {
				en: { greeting: "Hello" },
				fr: { greeting: "Bonjour" },
			},
		});

		expect(findings).toEqual([]);
	});
});
