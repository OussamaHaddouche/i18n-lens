export function resolveCatalogFile(
	translations: string,
	locale: string,
): string {
	return translations.replaceAll("{{locale}}", locale);
}
