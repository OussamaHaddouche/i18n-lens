import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Config, SourceFileInput } from "@i18n-lens/core";
import fg from "fast-glob";

export async function loadSources(
	config: Config,
	cwd: string,
): Promise<SourceFileInput[]> {
	const fileNames = await fg([...config.include], {
		cwd,
		absolute: false,
		onlyFiles: true,
	});

	const files: SourceFileInput[] = [];
	for (const fileName of fileNames) {
		const content = await readFile(join(cwd, fileName), "utf8");
		files.push({ fileName, content });
	}

	return files;
}
