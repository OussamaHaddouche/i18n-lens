import { formatjsAdapter } from "@i18n-lens/adapter-formatjs";
import type { Adapter, SourceAdapter } from "@i18n-lens/core";

export function resolveAdapter(adapterId: Adapter): SourceAdapter {
	switch (adapterId) {
		case "formatjs":
			return formatjsAdapter;
		default: {
			const exhaustive: never = adapterId;
			throw new Error(`Unsupported adapter: ${String(exhaustive)}`);
		}
	}
}
