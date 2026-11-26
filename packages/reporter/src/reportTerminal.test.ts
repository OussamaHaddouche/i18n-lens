import { mergeConfig } from "@i18n-lens/core";
import { describe, expect, it } from "vitest";
import { reportTerminal } from "./reportTerminal";

const config = mergeConfig({
	adapter: "formatjs",
	locales: ["en", "fr", "ar"],
	sourceLocale: "en",
	translations: "./src/locales/{{locale}}.json",
	include: ["src/**/*.{ts,tsx}"],
	rules: {},
});

describe("reportTerminal", () => {
	it("formats summary, issues, and exit counts like the README sample", () => {
		const result = reportTerminal(
			[
				{
					severity: "error",
					ruleId: "missing-translation",
					message: 'Missing key: "checkout.confirm"',
					location: { file: "./src/locales/fr.json" },
				},
				{
					severity: "error",
					ruleId: "hardcoded-text",
					message: 'Hardcoded text: "Forgot password?"',
					location: { file: "src/pages/Login.tsx", line: 24 },
				},
				{
					severity: "warning",
					ruleId: "unused-translation",
					message: 'Unused key: "dashboard.old_title"',
					location: { file: "./src/locales/en.json" },
				},
			],
			config,
		);

		expect(result.errors).toBe(2);
		expect(result.warnings).toBe(1);
		expect(result.text).toBe(`i18n-lens

Source locale: en
Locales: en, fr, ar

SUMMARY
  hardcoded-text       1
  missing-translation  1
  unused-translation   1

ISSUES
  error  missing-translation  ./src/locales/fr.json
         Missing key: "checkout.confirm"

  error  hardcoded-text  src/pages/Login.tsx:24
         Hardcoded text: "Forgot password?"

  warning  unused-translation  ./src/locales/en.json
           Unused key: "dashboard.old_title"

Finished with 2 error(s), 1 warning(s).
`);
	});

	it("reports a clean finish when there are no findings", () => {
		const result = reportTerminal([], config);

		expect(result.errors).toBe(0);
		expect(result.warnings).toBe(0);
		expect(result.text).toContain("Finished with 0 error(s), 0 warning(s).");
		expect(result.text).toContain("SUMMARY");
		expect(result.text).toContain("(none)");
		expect(result.text).not.toContain("ISSUES");
	});
});
