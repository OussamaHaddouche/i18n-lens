import { Command } from "commander";
import { runAnalyze } from "./runAnalyze";

async function main(): Promise<void> {
	const program = new Command();

	program
		.name("i18n-lens")
		.description("Find i18n problems in React + FormatJS projects")
		.version("0.1.0");

	program
		.command("analyze", { isDefault: true })
		.description("Analyze source files and translation catalogs")
		.action(async () => {
			const cwd = process.cwd();
			try {
				const result = await runAnalyze(cwd);
				for (const warning of result.compatWarnings) {
					console.error(`warning: ${warning}`);
				}
				process.stdout.write(result.text);
				process.exitCode = result.exitCode;
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				console.error(`i18n-lens: ${message}`);
				process.exitCode = 1;
			}
		});

	await program.parseAsync(process.argv);
}

void main();
