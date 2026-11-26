import { describe, expect, it } from "vitest";
import { unusedTranslation } from "./unusedTranslation";

describe("unusedTranslation", () => {
	it("reports source-catalog keys never referenced in source", () => {
		const findings = unusedTranslation({
			severity: "warning",
			sourceLocale: "en",
			translations: "./locales/{{locale}}.json",
			catalogs: {
				en: {
					greeting: "Hello",
					"dashboard.old_title": "Old",
				},
			},
			messageRefs: [
				{
					id: "greeting",
					location: { file: "src/App.tsx", line: 1 },
				},
			],
		});

		expect(findings).toEqual([
			{
				severity: "warning",
				ruleId: "unused-translation",
				message: 'Unused key: "dashboard.old_title"',
				location: { file: "./locales/en.json" },
			},
		]);
	});

	it("ignores keys that exist only in non-source catalogs", () => {
		const findings = unusedTranslation({
			severity: "warning",
			sourceLocale: "en",
			translations: "./locales/{{locale}}.json",
			catalogs: {
				en: { greeting: "Hello" },
				fr: { orphan: "Orphelin" },
			},
			messageRefs: [
				{
					id: "greeting",
					location: { file: "src/App.tsx", line: 1 },
				},
			],
		});

		expect(findings).toEqual([]);
	});

	it("returns no findings when every source key is referenced", () => {
		const findings = unusedTranslation({
			severity: "error",
			sourceLocale: "en",
			translations: "./locales/{{locale}}.json",
			catalogs: {
				en: { greeting: "Hello" },
			},
			messageRefs: [
				{
					id: "greeting",
					location: { file: "src/App.tsx", line: 1 },
				},
			],
		});

		expect(findings).toEqual([]);
	});
});
