import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Catalog, CatalogMap, Config } from "@i18n-lens/core";
import { resolveCatalogFile } from "@i18n-lens/core";

function assertFlatCatalog(value: unknown, filePath: string): Catalog {
	if (value === null || typeof value !== "object" || Array.isArray(value)) {
		throw new Error(
			`Catalog ${filePath} must be a JSON object of string messages`,
		);
	}

	const catalog: Catalog = {};
	for (const [key, message] of Object.entries(value)) {
		if (typeof message !== "string") {
			throw new Error(
				`Catalog ${filePath} must be flat string messages; key "${key}" is not a string`,
			);
		}
		catalog[key] = message;
	}
	return catalog;
}

export async function loadCatalogs(
	config: Config,
	cwd: string,
): Promise<CatalogMap> {
	const catalogs: CatalogMap = {};

	for (const locale of config.locales) {
		const relativePath = resolveCatalogFile(config.translations, locale);
		const filePath = join(cwd, relativePath);

		let raw: string;
		try {
			raw = await readFile(filePath, "utf8");
		} catch {
			catalogs[locale] = {};
			continue;
		}

		let parsed: unknown;
		try {
			parsed = JSON.parse(raw);
		} catch (error) {
			const detail = error instanceof Error ? error.message : String(error);
			throw new Error(`Catalog ${relativePath} is not valid JSON: ${detail}`);
		}
		catalogs[locale] = assertFlatCatalog(parsed, relativePath);
	}

	return catalogs;
}
