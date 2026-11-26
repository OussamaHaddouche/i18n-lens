import type { SourceAdapter } from "@i18n-lens/core";
import { formatjsCompatibility } from "./compatibility";
import { extract } from "./extract";

export const formatjsAdapter: SourceAdapter = {
	id: "formatjs",
	compatibility: formatjsCompatibility,
	extract,
};
