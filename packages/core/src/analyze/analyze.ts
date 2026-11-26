import type { CatalogMap, Config, Finding, SourceExtract } from "../types";
import { hardcodedText } from "./rules/hardcodedText";
import { missingSourceKey } from "./rules/missingSourceKey";
import { missingTranslation } from "./rules/missingTranslation";
import { unusedTranslation } from "./rules/unusedTranslation";

export type AnalyzeInput = {
	config: Config;
	catalogs: CatalogMap;
	source: SourceExtract;
};

function compareFindings(a: Finding, b: Finding): number {
	return (
		a.ruleId.localeCompare(b.ruleId) ||
		a.location.file.localeCompare(b.location.file) ||
		a.message.localeCompare(b.message)
	);
}

export function analyze({ config, catalogs, source }: AnalyzeInput): Finding[] {
	const findings: Finding[] = [
		...hardcodedText({
			severity: config.rules["hardcoded-text"],
			hardcoded: source.hardcoded,
		}),
		...missingSourceKey({
			severity: config.rules["missing-source-key"],
			sourceLocale: config.sourceLocale,
			catalogs,
			messageRefs: source.messageRefs,
		}),
		...missingTranslation({
			severity: config.rules["missing-translation"],
			sourceLocale: config.sourceLocale,
			locales: config.locales,
			translations: config.translations,
			catalogs,
		}),
		...unusedTranslation({
			severity: config.rules["unused-translation"],
			sourceLocale: config.sourceLocale,
			translations: config.translations,
			catalogs,
			messageRefs: source.messageRefs,
		}),
	];

	return findings.sort(compareFindings);
}
