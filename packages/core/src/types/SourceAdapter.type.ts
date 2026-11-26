import type { Adapter } from "./Config.type";
import type { SourceExtract } from "./SourceExtract.type";
import type { SourceFileInput } from "./SourceFileInput.type";

export type AdapterCompatibility = {
	packageName: string;
	range: string;
};

export type SourceAdapter = {
	readonly id: Adapter;
	readonly compatibility: readonly AdapterCompatibility[];
	extract(files: readonly SourceFileInput[]): SourceExtract;
};
