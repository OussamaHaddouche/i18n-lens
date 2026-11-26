import type { SourceFileInput } from "@i18n-lens/core";
import ts from "typescript";

function scriptKind(fileName: string): ts.ScriptKind {
	if (fileName.endsWith(".tsx")) {
		return ts.ScriptKind.TSX;
	}
	if (fileName.endsWith(".ts")) {
		return ts.ScriptKind.TS;
	}
	return ts.ScriptKind.TSX;
}

export function parseSourceFile(file: SourceFileInput): ts.SourceFile {
	return ts.createSourceFile(
		file.fileName,
		file.content,
		ts.ScriptTarget.Latest,
		true,
		scriptKind(file.fileName),
	);
}
