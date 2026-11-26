import type { CatalogMap, Finding, MessageRef, Severity } from "../../types";
import { resolveCatalogFile } from "../resolveCatalogFile";

type UnusedTranslationInput = {
	severity: Severity;
	sourceLocale: string;
	translations: string;
	catalogs: CatalogMap;
	messageRefs: readonly MessageRef[];
};

export function unusedTranslation({
	severity,
	sourceLocale,
	translations,
	catalogs,
	messageRefs,
}: UnusedTranslationInput): Finding[] {
	const sourceCatalog = catalogs[sourceLocale] ?? {};
	const usedIds = new Set(messageRefs.map((ref) => ref.id));
	const findings: Finding[] = [];

	for (const key of Object.keys(sourceCatalog)) {
		if (!usedIds.has(key)) {
			findings.push({
				severity,
				ruleId: "unused-translation",
				message: `Unused key: "${key}"`,
				location: {
					file: resolveCatalogFile(translations, sourceLocale),
				},
			});
		}
	}

	return findings;
}
