import ts from "typescript";
import { describe, expect, it } from "vitest";
import { parseSourceFile } from "./parseSourceFile";

describe("parseSourceFile", () => {
	it("parses TSX into a SourceFile", () => {
		const sourceFile = parseSourceFile({
			fileName: "src/App.tsx",
			content: `export const App = () => <div>Hi</div>;`,
		});

		expect(sourceFile.fileName).toBe("src/App.tsx");
		expect(sourceFile.languageVariant).toBe(ts.LanguageVariant.JSX);
	});

	it("parses TS without JSX variant", () => {
		const sourceFile = parseSourceFile({
			fileName: "src/messages.ts",
			content: `export const id = "hello";`,
		});

		expect(sourceFile.fileName).toBe("src/messages.ts");
		expect(sourceFile.languageVariant).toBe(ts.LanguageVariant.Standard);
	});
});
