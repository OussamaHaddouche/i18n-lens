import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { formatjsCompatibility } from "./compatibility";
import { formatjsAdapter } from "./formatjsAdapter";

describe("formatjsAdapter", () => {
	it("identifies as the formatjs adapter", () => {
		expect(formatjsAdapter.id).toBe("formatjs");
	});

	it("declares supported FormatJS package ranges", () => {
		expect(formatjsAdapter.compatibility).toEqual(formatjsCompatibility);
	});

	it("keeps package.json optional peers aligned with compatibility", () => {
		// vitest runs with this package as cwd; avoid __dirname (missing under ESM)
		const packageJson = JSON.parse(
			readFileSync(join(process.cwd(), "package.json"), "utf8"),
		) as {
			peerDependencies: Record<string, string>;
			peerDependenciesMeta: Record<string, { optional?: boolean }>;
		};

		for (const entry of formatjsCompatibility) {
			expect(packageJson.peerDependencies[entry.packageName]).toBe(entry.range);
			expect(
				packageJson.peerDependenciesMeta[entry.packageName]?.optional,
			).toBe(true);
		}
	});

	it("extracts id from FormattedMessage JSX", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "src/App.tsx",
				content: `export function App() {
  return <FormattedMessage id="greeting" />;
}
`,
			},
		]);

		expect(result.messageRefs).toEqual([
			{
				id: "greeting",
				location: { file: "src/App.tsx", line: 2, column: 31 },
			},
		]);
	});

	it("extracts id from formatMessage call", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "src/Hello.tsx",
				content: `export function Hello(intl: { formatMessage: Function }) {
  return intl.formatMessage({ id: "hello.world" });
}
`,
			},
		]);

		expect(result.messageRefs).toEqual([
			{
				id: "hello.world",
				location: { file: "src/Hello.tsx", line: 2, column: 35 },
			},
		]);
	});

	it("extracts ids from defineMessages", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "src/messages.ts",
				content: `export const messages = defineMessages({
  confirm: { id: "checkout.confirm", defaultMessage: "Confirm" },
  cancel: { id: "checkout.cancel", defaultMessage: "Cancel" },
});
`,
			},
		]);

		expect(result.messageRefs).toEqual([
			{
				id: "checkout.confirm",
				location: { file: "src/messages.ts", line: 2, column: 18 },
			},
			{
				id: "checkout.cancel",
				location: { file: "src/messages.ts", line: 3, column: 17 },
			},
		]);
	});

	it("extracts id from defineMessage", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "src/title.ts",
				content: `export const title = defineMessage({
  id: "page.title",
  defaultMessage: "Title",
});
`,
			},
		]);

		expect(result.messageRefs).toEqual([
			{
				id: "page.title",
				location: { file: "src/title.ts", line: 2, column: 7 },
			},
		]);
	});

	it("merges message refs from multiple files", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "a.tsx",
				content: `<FormattedMessage id="a" />`,
			},
			{
				fileName: "b.tsx",
				content: `formatMessage({ id: "b" })`,
			},
		]);

		expect(result.messageRefs.map((ref) => ref.id)).toEqual(["a", "b"]);
	});

	it("extracts hardcoded JSX text", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "src/Login.tsx",
				content: `export function Login() {
  return <button>Forgot password?</button>;
}
`,
			},
		]);

		expect(result.hardcoded).toEqual([
			{
				text: "Forgot password?",
				location: { file: "src/Login.tsx", line: 2, column: 18 },
			},
		]);
		expect(result.messageRefs).toEqual([]);
	});

	it("points hardcoded locations at the visible text, not leading whitespace", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "src/Login.tsx",
				content: `export function Login() {
  return (
    <button>
      Forgot password?
    </button>
  );
}
`,
			},
		]);

		expect(result.hardcoded).toEqual([
			{
				text: "Forgot password?",
				location: { file: "src/Login.tsx", line: 4, column: 7 },
			},
		]);
	});

	it("extracts FormattedMessage id from a JSX expression string", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "src/App.tsx",
				content: `export function App() {
  return <FormattedMessage id={"greeting"} />;
}
`,
			},
		]);

		expect(result.messageRefs).toEqual([
			{
				id: "greeting",
				location: { file: "src/App.tsx", line: 2, column: 32 },
			},
		]);
	});

	it("skips JSX text inside FormattedMessage", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "src/App.tsx",
				content: `export function App() {
  return <FormattedMessage id="greeting">Hello</FormattedMessage>;
}
`,
			},
		]);

		expect(result.messageRefs.map((ref) => ref.id)).toEqual(["greeting"]);
		expect(result.hardcoded).toEqual([]);
	});

	it("ignores whitespace-only JSX text", () => {
		const result = formatjsAdapter.extract([
			{
				fileName: "src/App.tsx",
				content: `export function App() {
  return (
    <div>
      <span />
    </div>
  );
}
`,
			},
		]);

		expect(result.hardcoded).toEqual([]);
	});
});
