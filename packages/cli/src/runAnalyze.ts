import { analyze } from "@i18n-lens/core";
import { reportTerminal } from "@i18n-lens/reporter";
import { checkCompatibility } from "./checkCompatibility";
import { loadCatalogs } from "./loadCatalogs";
import { loadConfig } from "./loadConfig";
import { loadSources } from "./loadSources";
import { resolveAdapter } from "./resolveAdapter";

export type AnalyzeResult = {
	exitCode: number;
	text: string;
	compatWarnings: string[];
};

export async function runAnalyze(cwd: string): Promise<AnalyzeResult> {
	const config = await loadConfig(cwd);
	const adapter = resolveAdapter(config.adapter);
	const compatWarnings = checkCompatibility(adapter, cwd);
	const [catalogs, sourceFiles] = await Promise.all([
		loadCatalogs(config, cwd),
		loadSources(config, cwd),
	]);
	const source = adapter.extract(sourceFiles);
	const findings = analyze({ config, catalogs, source });
	const report = reportTerminal(findings, config);

	return {
		exitCode: report.errors > 0 ? 1 : 0,
		text: report.text,
		compatWarnings,
	};
}
