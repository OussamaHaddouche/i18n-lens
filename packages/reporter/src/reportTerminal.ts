import type { Config, Finding, Rule } from "@i18n-lens/core";

export type TerminalReport = {
	errors: number;
	warnings: number;
	text: string;
};

const RULE_ORDER: readonly Rule[] = [
	"hardcoded-text",
	"missing-source-key",
	"missing-translation",
	"unused-translation",
];

function formatLocation(finding: Finding): string {
	const { file, line } = finding.location;
	return line === undefined ? file : `${file}:${line}`;
}

function countByRule(findings: readonly Finding[]): Map<Rule, number> {
	const counts = new Map<Rule, number>();
	for (const finding of findings) {
		counts.set(finding.ruleId, (counts.get(finding.ruleId) ?? 0) + 1);
	}
	return counts;
}

export function reportTerminal(
	findings: readonly Finding[],
	config: Config,
): TerminalReport {
	let errors = 0;
	let warnings = 0;
	for (const finding of findings) {
		if (finding.severity === "error") {
			errors += 1;
		} else {
			warnings += 1;
		}
	}
	const counts = countByRule(findings);

	const lines: string[] = [
		"i18n-lens",
		"",
		`Source locale: ${config.sourceLocale}`,
		`Locales: ${config.locales.join(", ")}`,
		"",
		"SUMMARY",
	];

	const summaryRules = RULE_ORDER.filter(
		(ruleId) => (counts.get(ruleId) ?? 0) > 0,
	);
	const labelWidth = Math.max(
		...summaryRules.map((ruleId) => ruleId.length),
		"missing-translation".length,
	);

	if (summaryRules.length === 0) {
		lines.push("  (none)");
	} else {
		for (const ruleId of summaryRules) {
			const count = counts.get(ruleId) ?? 0;
			lines.push(`  ${ruleId.padEnd(labelWidth)}  ${count}`);
		}
	}

	if (findings.length > 0) {
		lines.push("", "ISSUES");
		for (const finding of findings) {
			const location = formatLocation(finding);
			const messageIndent = `  ${" ".repeat(finding.severity.length)}  `;
			lines.push(
				`  ${finding.severity}  ${finding.ruleId}  ${location}`,
				`${messageIndent}${finding.message}`,
				"",
			);
		}
		if (lines.at(-1) === "") {
			lines.pop();
		}
	}

	lines.push(
		"",
		`Finished with ${errors} error(s), ${warnings} warning(s).`,
		"",
	);

	return {
		errors,
		warnings,
		text: lines.join("\n"),
	};
}
