import { describe, expect, it } from "vitest";
import { hardcodedText } from "./hardcodedText";

describe("hardcodedText", () => {
	it("maps hardcoded extract entries to findings", () => {
		const findings = hardcodedText({
			severity: "error",
			hardcoded: [
				{
					text: "Forgot password?",
					location: { file: "src/pages/Login.tsx", line: 24, column: 8 },
				},
			],
		});

		expect(findings).toEqual([
			{
				severity: "error",
				ruleId: "hardcoded-text",
				message: 'Hardcoded text: "Forgot password?"',
				location: { file: "src/pages/Login.tsx", line: 24, column: 8 },
			},
		]);
	});

	it("returns no findings when there are no hardcoded strings", () => {
		const findings = hardcodedText({
			severity: "warning",
			hardcoded: [],
		});

		expect(findings).toEqual([]);
	});
});
