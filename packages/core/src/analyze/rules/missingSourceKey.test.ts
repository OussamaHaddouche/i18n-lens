import { describe, expect, it } from "vitest";
import { missingSourceKey } from "./missingSourceKey";

describe("missingSourceKey", () => {
	it("reports referenced keys absent from the source catalog", () => {
		const findings = missingSourceKey({
			severity: "error",
			sourceLocale: "en",
			catalogs: {
				en: { greeting: "Hello" },
			},
			messageRefs: [
				{
					id: "checkout.confirm",
					location: { file: "src/Checkout.tsx", line: 12, column: 4 },
				},
			],
		});

		expect(findings).toEqual([
			{
				severity: "error",
				ruleId: "missing-source-key",
				message: 'Missing source key: "checkout.confirm"',
				location: { file: "src/Checkout.tsx", line: 12, column: 4 },
			},
		]);
	});

	it("treats a missing source catalog as empty", () => {
		const findings = missingSourceKey({
			severity: "warning",
			sourceLocale: "en",
			catalogs: {},
			messageRefs: [
				{
					id: "title",
					location: { file: "src/App.tsx", line: 3 },
				},
			],
		});

		expect(findings).toEqual([
			{
				severity: "warning",
				ruleId: "missing-source-key",
				message: 'Missing source key: "title"',
				location: { file: "src/App.tsx", line: 3 },
			},
		]);
	});

	it("returns no findings when every referenced key exists in the source catalog", () => {
		const findings = missingSourceKey({
			severity: "error",
			sourceLocale: "en",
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
