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

`@i18n-lens/core` analyzes catalogs and a source extract. `@i18n-lens/parser` + `@i18n-lens/adapter-formatjs` can build that extract today. CLI and reporters are still planned.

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

- [ ] Terminal output
- [ ] JSON report
- [x] Rule severity in config (`warning` / `error`)
- [ ] Non-zero exit code when errors are found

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
│   └── reporter/             # terminal + JSON
├── examples/
│   └── react-formatjs/
├── package.json
└── pnpm-workspace.yaml
```

## Planned usage

Shape of the API we are aiming for (not implemented yet):

### Install

```bash
npm install -D i18n-lens
```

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

### Run

```bash
npx i18n-lens analyze
```

### Example output

```text
i18n-lens

Source locale: en
Locales: en, fr, ar

SUMMARY
  hardcoded-text         12
  missing-translation     8
  unused-translation      5

ISSUES
  error  missing-translation  ./src/locales/fr.json
         Missing key: checkout.confirm

  error  hardcoded-text  src/pages/Login.tsx:24
         Hardcoded text: "Forgot password?"

  warning  unused-translation  ./src/locales/en.json
           Unused key: dashboard.old_title

Finished with 2 error(s), 1 warning(s).
```

## Roadmap

| Version | Scope                                                                             | Status  |
| ------- | --------------------------------------------------------------------------------- | ------- |
| 0.1     | Monorepo, shared types, Zod config, defaults merged with user config              | Done    |
| 0.1     | Core analyzer: catalog missing / unused / missing-source-key + hardcoded findings | Done    |
| 0.1     | Parser + FormatJS SourceAdapter (message ids + basic hardcoded JSX text)          | Done    |
| 0.1     | Terminal reporter + exit codes                                                    | Planned |
| 0.2     | JSON reporter, richer hardcoded-attribute checks                                  | Planned |
| 0.3     | CI examples, tighter DX (better errors, config docs)                              | Planned |

Further adapters, HTML reports, and autofix are backlog only after 0.1 is useful on a real app.

## Adapter compatibility

Each source adapter declares which library versions it supports (`SourceAdapter.compatibility`) and mirrors that as optional peerDependencies.

- **`@i18n-lens/adapter-formatjs`** supports `react-intl` and `@formatjs/intl` **`>=6 <9`**. Extraction is AST-based; it does not link against the user’s FormatJS build. If a future FormatJS major changes message-id APIs, we narrow or widen that range and bump the adapter.

## Design notes

1. **Adapters are pluggable** — FormatJS is first; core only depends on `SourceAdapter` / `SourceExtract`.
2. **Findings carry rule id + resolved severity** — Reporters should not need to re-read config.
3. **Config is flat** — Locales, paths, adapter id, and rules at the top level.
4. **Keep packages thin** — Core stays free of TS compiler and library-specific details.

## Contributing

Early days. Issues and ideas are welcome, especially once 0.1 exists and you can run it on a real project.

## License

MIT
