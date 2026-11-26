import type { CatalogMap, Finding, MessageRef, Severity } from "../../types";

type MissingSourceKeyInput = {
	severity: Severity;
	sourceLocale: string;
	catalogs: CatalogMap;
	messageRefs: readonly MessageRef[];
};

export function missingSourceKey({
	severity,
	sourceLocale,
	catalogs,
	messageRefs,
}: MissingSourceKeyInput): Finding[] {
	const sourceCatalog = catalogs[sourceLocale] ?? {};
	const findings: Finding[] = [];

	for (const ref of messageRefs) {
		if (!(ref.id in sourceCatalog)) {
			findings.push({
				severity,
				ruleId: "missing-source-key",
				message: `Missing source key: "${ref.id}"`,
				location: ref.location,
			});
		}
	}

	return findings;
}
