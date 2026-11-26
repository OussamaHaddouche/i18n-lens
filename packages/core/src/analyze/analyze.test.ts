import { describe, expect, it } from "vitest";
import { mergeConfig } from "../config";
import { analyze } from "./analyze";

const config = mergeConfig({
	adapter: "formatjs",
	locales: ["en", "fr"],
	sourceLocale: "en",
	translations: "./locales/{{locale}}.json",
	include: ["src/**/*.{ts,tsx}"],
	rules: {
		"hardcoded-text": "warning",
		"unused-translation": "warning",
	},
});

describe("analyze", () => {
	it("runs all rules and returns findings sorted by ruleId, file, then message", () => {
		const findings = analyze({
			config,
			catalogs: {
				en: {
					greeting: "Hello",
					"dashboard.old_title": "Old",
				},
				fr: {
					greeting: "Bonjour",
				},
			},
			source: {
				messageRefs: [
					{
						id: "greeting",
						location: { file: "src/App.tsx", line: 1 },
					},
					{
						id: "checkout.confirm",
						location: { file: "src/Checkout.tsx", line: 12 },
					},
				],
				hardcoded: [
					{
						text: "Forgot password?",
						location: { file: "src/pages/Login.tsx", line: 24 },
					},
				],
			},
		});

		expect(findings).toEqual([
			{
				severity: "warning",
				ruleId: "hardcoded-text",
				message: 'Hardcoded text: "Forgot password?"',
				location: { file: "src/pages/Login.tsx", line: 24 },
			},
			{
				severity: "error",
				ruleId: "missing-source-key",
				message: 'Missing source key: "checkout.confirm"',
				location: { file: "src/Checkout.tsx", line: 12 },
			},
			{
				severity: "error",
				ruleId: "missing-translation",
				message: 'Missing key: "dashboard.old_title"',
				location: { file: "./locales/fr.json" },
			},
			{
				severity: "warning",
				ruleId: "unused-translation",
				message: 'Unused key: "dashboard.old_title"',
				location: { file: "./locales/en.json" },
			},
		]);
	});

	it("treats absent locale catalogs as empty when checking missing translations", () => {
		const findings = analyze({
			config,
			catalogs: {
				en: { title: "Title" },
			},
			source: {
				messageRefs: [
					{
						id: "title",
						location: { file: "src/App.tsx", line: 1 },
					},
				],
				hardcoded: [],
			},
		});

		expect(findings).toEqual([
			{
				severity: "error",
				ruleId: "missing-translation",
				message: 'Missing key: "title"',
				location: { file: "./locales/fr.json" },
			},
		]);
	});
});
