import { createRequire } from "node:module";
import { join } from "node:path";
import type { SourceAdapter } from "@i18n-lens/core";
import semver from "semver";

function readInstalledVersion(
	packageName: string,
	cwd: string,
): string | undefined {
	try {
		const require = createRequire(join(cwd, "package.json"));
		const packageJsonPath = require.resolve(`${packageName}/package.json`);
		const packageJson = require(packageJsonPath) as { version?: string };
		return packageJson.version;
	} catch {
		return undefined;
	}
}

export function checkCompatibility(
	adapter: SourceAdapter,
	cwd: string,
): string[] {
	const warnings: string[] = [];

	for (const entry of adapter.compatibility) {
		const version = readInstalledVersion(entry.packageName, cwd);
		if (!version) {
			continue;
		}
		if (!semver.satisfies(version, entry.range, { includePrerelease: true })) {
			warnings.push(
				`${entry.packageName}@${version} is outside adapter "${adapter.id}" support range ${entry.range}`,
			);
		}
	}

	return warnings;
}
