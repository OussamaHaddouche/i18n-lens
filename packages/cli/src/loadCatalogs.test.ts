import { rmSync } from "node:fs";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mergeConfig } from "@i18n-lens/core";
import { afterEach, describe, expect, it } from "vitest";
import { loadCatalogs } from "./loadCatalogs";

const dirs: string[] = [];

afterEach(() => {
	for (const dir of dirs.splice(0)) {
		rmSync(dir, { recursive: true, force: true });
	}
});

describe("loadCatalogs", () => {
	it("loads flat locale JSON files", async () => {
		const cwd = await mkdtemp(join(tmpdir(), "i18n-lens-"));
		dirs.push(cwd);
		await mkdir(join(cwd, "locales"));
		await writeFile(
			join(cwd, "locales", "en.json"),
			JSON.stringify({ greeting: "Hello" }),
		);
		await writeFile(
			join(cwd, "locales", "fr.json"),
			JSON.stringify({ greeting: "Bonjour" }),
		);

		const config = mergeConfig({
			adapter: "formatjs",
			locales: ["en", "fr"],
			sourceLocale: "en",
			translations: "./locales/{{locale}}.json",
			include: ["src/**/*.tsx"],
			rules: {},
		});

		await expect(loadCatalogs(config, cwd)).resolves.toEqual({
			en: { greeting: "Hello" },
			fr: { greeting: "Bonjour" },
		});
	});

	it("treats missing catalog files as empty", async () => {
		const cwd = await mkdtemp(join(tmpdir(), "i18n-lens-"));
		dirs.push(cwd);
		await mkdir(join(cwd, "locales"));
		await writeFile(
			join(cwd, "locales", "en.json"),
			JSON.stringify({ title: "Title" }),
		);

		const config = mergeConfig({
			adapter: "formatjs",
			locales: ["en", "fr"],
			sourceLocale: "en",
			translations: "./locales/{{locale}}.json",
			include: ["src/**/*.tsx"],
			rules: {},
		});

		await expect(loadCatalogs(config, cwd)).resolves.toEqual({
			en: { title: "Title" },
			fr: {},
		});
	});

	it("rejects nested catalog values", async () => {
		const cwd = await mkdtemp(join(tmpdir(), "i18n-lens-"));
		dirs.push(cwd);
		await mkdir(join(cwd, "locales"));
		await writeFile(
			join(cwd, "locales", "en.json"),
			JSON.stringify({ nest: { a: "b" } }),
		);

		const config = mergeConfig({
			adapter: "formatjs",
			locales: ["en"],
			sourceLocale: "en",
			translations: "./locales/{{locale}}.json",
			include: ["src/**/*.tsx"],
			rules: {},
		});

		await expect(loadCatalogs(config, cwd)).rejects.toThrow(/flat string/);
	});

	it("rejects invalid catalog JSON with a clear error", async () => {
		const cwd = await mkdtemp(join(tmpdir(), "i18n-lens-"));
		dirs.push(cwd);
		await mkdir(join(cwd, "locales"));
		await writeFile(join(cwd, "locales", "en.json"), "{not-json");

		const config = mergeConfig({
			adapter: "formatjs",
			locales: ["en"],
			sourceLocale: "en",
			translations: "./locales/{{locale}}.json",
			include: ["src/**/*.tsx"],
			rules: {},
		});

		await expect(loadCatalogs(config, cwd)).rejects.toThrow(/not valid JSON/);
	});
});
