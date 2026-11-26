import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runAnalyze } from "./runAnalyze";

describe("runAnalyze", () => {
	it("analyzes the FormatJS example and fails on errors", async () => {
		const cwd = join(process.cwd(), "..", "..", "examples", "react-formatjs");
		const result = await runAnalyze(cwd);

		expect(result.exitCode).toBe(1);
		expect(result.text).toContain("missing-translation");
		expect(result.text).toContain("hardcoded-text");
		expect(result.text).toContain('Missing key: "dashboard.old_title"');
		expect(result.text).toContain('Hardcoded text: "Forgot password?"');
		expect(result.text).toContain("Finished with 1 error(s), 2 warning(s).");
	});
});
