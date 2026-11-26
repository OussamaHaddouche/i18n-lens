import type { CatalogMap, Finding, Severity } from "../../types";
import { resolveCatalogFile } from "../resolveCatalogFile";

type MissingTranslationInput = {
	severity: Severity;
	sourceLocale: string;
	locales: readonly string[];
	translations: string;
	catalogs: CatalogMap;
};

export function missingTranslation({
	severity,
	sourceLocale,
	locales,
	translations,
	catalogs,
}: MissingTranslationInput): Finding[] {
	const sourceCatalog = catalogs[sourceLocale] ?? {};
	const sourceKeys = Object.keys(sourceCatalog);
	const findings: Finding[] = [];

	for (const locale of locales) {
		if (locale === sourceLocale) {
			continue;
		}

		const catalog = catalogs[locale] ?? {};

		for (const key of sourceKeys) {
			if (!(key in catalog)) {
				findings.push({
					severity,
					ruleId: "missing-translation",
					message: `Missing key: "${key}"`,
					location: { file: resolveCatalogFile(translations, locale) },
				});
			}
		}
	}

	return findings;
}
