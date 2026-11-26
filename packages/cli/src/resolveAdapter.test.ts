import { describe, expect, it } from "vitest";
import { resolveAdapter } from "./resolveAdapter";

describe("resolveAdapter", () => {
	it("returns the formatjs adapter", () => {
		const adapter = resolveAdapter("formatjs");
		expect(adapter.id).toBe("formatjs");
	});
});
