import type { Finding, HardcodedString, Severity } from "../../types";

type HardcodedTextInput = {
	severity: Severity;
	hardcoded: readonly HardcodedString[];
};

export function hardcodedText({
	severity,
	hardcoded,
}: HardcodedTextInput): Finding[] {
	return hardcoded.map((entry) => ({
		severity,
		ruleId: "hardcoded-text",
		message: `Hardcoded text: "${entry.text}"`,
		location: entry.location,
	}));
}
