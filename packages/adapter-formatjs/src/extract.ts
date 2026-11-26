import type {
	HardcodedString,
	MessageRef,
	SourceExtract,
	SourceFileInput,
} from "@i18n-lens/core";
import { parseSourceFile, ts } from "@i18n-lens/parser";

function locationAt(
	sourceFile: ts.SourceFile,
	position: number,
): MessageRef["location"] {
	const { line, character } =
		sourceFile.getLineAndCharacterOfPosition(position);
	return {
		file: sourceFile.fileName,
		line: line + 1,
		column: character + 1,
	};
}

function locationOf(
	sourceFile: ts.SourceFile,
	node: ts.Node,
): MessageRef["location"] {
	return locationAt(sourceFile, node.getStart(sourceFile));
}

function locationOfJsxText(
	sourceFile: ts.SourceFile,
	node: ts.JsxText,
): MessageRef["location"] {
	const raw = node.getText(sourceFile);
	const leadingWhitespace = raw.match(/^\s*/)?.[0]?.length ?? 0;
	return locationAt(sourceFile, node.getStart(sourceFile) + leadingWhitespace);
}

function stringLiteralId(
	node: ts.Expression | ts.JsxAttributeValue | undefined,
): ts.StringLiteral | undefined {
	if (!node) {
		return undefined;
	}
	if (ts.isStringLiteral(node)) {
		return node;
	}
	if (
		ts.isJsxExpression(node) &&
		node.expression &&
		ts.isStringLiteral(node.expression)
	) {
		return node.expression;
	}
	return undefined;
}

function idFromObjectLiteral(
	object: ts.ObjectLiteralExpression,
): ts.StringLiteral | undefined {
	for (const property of object.properties) {
		if (
			ts.isPropertyAssignment(property) &&
			ts.isIdentifier(property.name) &&
			property.name.text === "id"
		) {
			return stringLiteralId(property.initializer);
		}
	}
	return undefined;
}

function pushId(
	messageRefs: MessageRef[],
	sourceFile: ts.SourceFile,
	literal: ts.StringLiteral,
): void {
	messageRefs.push({
		id: literal.text,
		location: locationOf(sourceFile, literal),
	});
}

function isFormatMessageCallee(expression: ts.Expression): boolean {
	// shortcut: name-only match, not import-binding aware
	if (ts.isIdentifier(expression)) {
		return expression.text === "formatMessage";
	}
	if (ts.isPropertyAccessExpression(expression)) {
		return expression.name.text === "formatMessage";
	}
	return false;
}

function isFormattedMessageElement(
	node: ts.JsxOpeningElement | ts.JsxSelfClosingElement,
): boolean {
	// shortcut: name-only match, not import-binding aware
	const { tagName } = node;
	return ts.isIdentifier(tagName) && tagName.text === "FormattedMessage";
}

function visitJsxAttributes(
	attributes: ts.JsxAttributes,
	sourceFile: ts.SourceFile,
	messageRefs: MessageRef[],
): void {
	for (const attribute of attributes.properties) {
		if (
			ts.isJsxAttribute(attribute) &&
			ts.isIdentifier(attribute.name) &&
			attribute.name.text === "id"
		) {
			const literal = stringLiteralId(attribute.initializer);
			if (literal) {
				pushId(messageRefs, sourceFile, literal);
			}
		}
	}
}

function visitCallExpression(
	node: ts.CallExpression,
	sourceFile: ts.SourceFile,
	messageRefs: MessageRef[],
): void {
	const arg = node.arguments[0];
	if (!arg) {
		return;
	}

	if (
		isFormatMessageCallee(node.expression) &&
		ts.isObjectLiteralExpression(arg)
	) {
		const literal = idFromObjectLiteral(arg);
		if (literal) {
			pushId(messageRefs, sourceFile, literal);
		}
		return;
	}

	if (!ts.isIdentifier(node.expression)) {
		return;
	}

	// shortcut: name-only match, not import-binding aware
	if (node.expression.text === "defineMessage") {
		if (ts.isObjectLiteralExpression(arg)) {
			const literal = idFromObjectLiteral(arg);
			if (literal) {
				pushId(messageRefs, sourceFile, literal);
			}
		}
		return;
	}

	if (node.expression.text === "defineMessages") {
		if (!ts.isObjectLiteralExpression(arg)) {
			return;
		}
		for (const property of arg.properties) {
			if (
				ts.isPropertyAssignment(property) &&
				ts.isObjectLiteralExpression(property.initializer)
			) {
				const literal = idFromObjectLiteral(property.initializer);
				if (literal) {
					pushId(messageRefs, sourceFile, literal);
				}
			}
		}
	}
}

function parentIsFormattedMessage(node: ts.Node): boolean {
	const parent = node.parent;
	return (
		!!parent &&
		ts.isJsxElement(parent) &&
		isFormattedMessageElement(parent.openingElement)
	);
}

function visit(
	node: ts.Node,
	sourceFile: ts.SourceFile,
	messageRefs: MessageRef[],
	hardcoded: HardcodedString[],
): void {
	if (
		(ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
		isFormattedMessageElement(node)
	) {
		visitJsxAttributes(node.attributes, sourceFile, messageRefs);
	}

	if (ts.isCallExpression(node)) {
		visitCallExpression(node, sourceFile, messageRefs);
	}

	if (ts.isJsxText(node) && !parentIsFormattedMessage(node)) {
		const text = node.getText(sourceFile).trim();
		if (text.length > 0) {
			hardcoded.push({
				text,
				location: locationOfJsxText(sourceFile, node),
			});
		}
	}

	ts.forEachChild(node, (child) => {
		visit(child, sourceFile, messageRefs, hardcoded);
	});
}

export function extract(files: readonly SourceFileInput[]): SourceExtract {
	const messageRefs: MessageRef[] = [];
	const hardcoded: HardcodedString[] = [];

	for (const file of files) {
		const sourceFile = parseSourceFile(file);
		visit(sourceFile, sourceFile, messageRefs, hardcoded);
	}

	return { messageRefs, hardcoded };
}
