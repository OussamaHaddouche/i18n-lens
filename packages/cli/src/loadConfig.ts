import { access } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Config } from "@i18n-lens/core";
import { mergeConfig, UserConfigSchema } from "@i18n-lens/core";
import { createJiti } from "jiti";

const CONFIG_FILES = [
	"i18n-lens.config.ts",
	"i18n-lens.config.mts",
	"i18n-lens.config.js",
	"i18n-lens.config.mjs",
	"i18n-lens.config.cjs",
] as const;

async function resolveConfigPath(cwd: string): Promise<string> {
	for (const fileName of CONFIG_FILES) {
		const candidate = join(cwd, fileName);
		try {
			await access(candidate);
			return candidate;
		} catch {
			// try next
		}
	}
	throw new Error(
		`No i18n-lens config found in ${cwd} (expected i18n-lens.config.ts)`,
	);
}

export async function loadConfig(cwd: string): Promise<Config> {
	const configPath = await resolveConfigPath(cwd);
	const jiti = createJiti(pathToFileURL(configPath).href);
	const loaded = (await jiti.import(configPath)) as {
		default?: unknown;
	};
	const raw = loaded.default ?? loaded;
	return mergeConfig(UserConfigSchema.parse(raw));
}
