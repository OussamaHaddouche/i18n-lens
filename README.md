# i18n-lens

CLI that finds i18n problems in React + FormatJS projects: hardcoded UI strings, missing translation keys, and unused messages.

> Early development. APIs will change.

## The problem

Lint and typecheck do not catch most i18n mistakes. Common ones:

- Hardcoded user-facing strings in components
- Keys present in one locale but missing in others
- Messages left in catalogs after the code stopped using them

Those usually show up in review or in production. i18n-lens is meant to catch them in CI.

## Features

`i18n-lens analyze` loads config, extracts FormatJS message ids / hardcoded JSX text, diffs catalogs, and prints a terminal report. JSON reporting is still planned.

### Source analysis (React / TSX)

- [x] Hardcoded JSX text
- [ ] Hardcoded strings in common UI attributes (`placeholder`, `title`, `aria-label`, …)
- [x] Message ids from FormatJS APIs (`FormattedMessage`, `formatMessage`, `defineMessages`, `defineMessage`)

### Catalog analysis

- [x] Missing keys across locales
- [x] Unused keys (in source catalog, never referenced from source)
- [x] Keys referenced in source but missing from the source locale
- [x] Configurable source locale

### Reporting

- [x] Terminal output
- [ ] JSON report
- [x] Rule severity in config (`warning` / `error`)
- [x] Non-zero exit code when errors are found

Out of scope for now: coverage percentages, HTML reports, autofix, other i18n libraries, visual/RTL checks.

## How it works

```text
  Source files (TS/TSX)          Translation catalogs
           |                              |
           v                              v
    Parser + source adapter         Catalog loader
    (e.g. FormatJS)                       |
           |                              |
           +--------------+---------------+
                          |
                          v
                   Analysis (rules)
                          |
                          v
                       Findings
                          |
              +-----------+-----------+
              |                       |
              v                       v
           Terminal                  JSON
```

Core owns shared types, the `SourceAdapter` contract, rules, and orchestration. Parsing is shared; each i18n library gets its own adapter package.

## Stack

| Technology              | Purpose                                                         |
| ----------------------- | --------------------------------------------------------------- |
| TypeScript              | Implementation                                                  |
| TypeScript Compiler API | Source / AST analysis (`parser`)                                |
| FormatJS                | First source adapter (`react-intl` / `@formatjs/intl` `>=6 <9`) |
| Node.js                 | Runtime                                                         |
| pnpm                    | Monorepo                                                        |
| Vitest                  | Tests                                                           |
| Commander               | CLI                                                             |
| Zod                     | Config validation                                               |

## Package layout

```text
i18n-lens/
├── packages/
│   ├── core/                 # types, SourceAdapter contract, rules, analyzer
│   ├── parser/               # TypeScript/TSX parsing helpers
│   ├── adapter-formatjs/     # FormatJS SourceAdapter
│   ├── cli/                  # config + `analyze` command
│   └── reporter/             # terminal (JSON planned)
├── examples/
│   └── react-formatjs/
├── package.json
└── pnpm-workspace.yaml
```

## Usage

### Try it

i18n-lens is not published to npm yet. The `i18n-lens` package on npm is a different project, so don't install that one.

For now, run it from this repo:

```bash
git clone https://github.com/OussamaHaddouche/i18n-lens.git
cd i18n-lens
pnpm install
pnpm --filter example-react-formatjs analyze
```

The example has translation problems on purpose, so the command reports them and exits with code 1.

### Config

```ts
// i18n-lens.config.ts

import { defineConfig } from "i18n-lens";

export default defineConfig({
	adapter: "formatjs",
	sourceLocale: "en",
	locales: ["en", "fr", "ar"],
	translations: "./src/locales/{{locale}}.json",
	include: ["src/**/*.{ts,tsx}"],
	rules: {
		"hardcoded-text": "warning",
		"missing-translation": "error",
		"unused-translation": "warning",
	},
});
```

### Example output

```text
i18n-lens

Source locale: en
Locales: en, fr

SUMMARY
  hardcoded-text       1
  missing-translation  1
  unused-translation   1

ISSUES
  warning  hardcoded-text  src/App.tsx:5
           Hardcoded text: "Forgot password?"

  error  missing-translation  ./locales/fr.json
         Missing key: "dashboard.old_title"

  warning  unused-translation  ./locales/en.json
           Unused key: "dashboard.old_title"

Finished with 1 error(s), 2 warning(s).
```

## Roadmap

| Version | Scope                                                                             | Status  |
| ------- | --------------------------------------------------------------------------------- | ------- |
| 0.1     | Monorepo, shared types, Zod config, defaults merged with user config              | Done    |
| 0.1     | Core analyzer: catalog missing / unused / missing-source-key + hardcoded findings | Done    |
| 0.1     | Parser + FormatJS SourceAdapter (message ids + basic hardcoded JSX text)          | Done    |
| 0.1     | Terminal reporter + exit codes                                                    | Done    |
| 0.2     | JSON reporter, richer hardcoded-attribute checks                                  | Planned |
| 0.3     | CI examples, tighter DX (better errors, config docs)                              | Planned |

Further adapters, HTML reports, and autofix are backlog only after 0.1 is useful on a real app.

## Adapter compatibility

Each source adapter declares which library versions it supports (`SourceAdapter.compatibility`) and mirrors that as optional peerDependencies.

- **`@i18n-lens/adapter-formatjs`** supports `react-intl` and `@formatjs/intl` **`>=6 <9`**. Extraction is AST-based; it does not link against the user’s FormatJS build. If a future FormatJS major changes message-id APIs, we narrow or widen that range and bump the adapter.

## Design notes

1. Adapters are pluggable. FormatJS is the first one, and core only depends on `SourceAdapter` / `SourceExtract`.
2. Each finding carries its rule id and resolved severity, so reporters don't need to re-read the config.
3. The config is flat: locales, paths, adapter id and rules are all at the top level.
4. Packages stay thin. Core contains no TypeScript compiler or library-specific code.

## Contributing

Early days. Try `examples/react-formatjs` with `pnpm --filter example-react-formatjs analyze`. Issues and ideas are welcome.

## License

MIT
