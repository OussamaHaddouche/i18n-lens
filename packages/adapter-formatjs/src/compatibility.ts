import type { AdapterCompatibility } from "@i18n-lens/core";

/** Keep in sync with peerDependencies in package.json (enforced by tests). */
export const formatjsCompatibility: readonly AdapterCompatibility[] = [
	{ packageName: "react-intl", range: ">=6 <9" },
	{ packageName: "@formatjs/intl", range: ">=6 <9" },
];
