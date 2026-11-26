import { describe, expect, it } from "vitest";
import { defineConfig } from "./defineConfig";

describe("defineConfig", () => {
	it("returns the same config object for typing", () => {
		const config = defineConfig({
			adapter: "formatjs",
			locales: ["en"],
			sourceLocale: "en",
			translations: "./locales/{{locale}}.json",
			include: ["src/**/*.tsx"],
			rules: {},
		});

		expect(config.adapter).toBe("formatjs");
		expect(config.locales).toEqual(["en"]);
	});
});
