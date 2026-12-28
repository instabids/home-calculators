# Automated setup for Cline and coding agents

Use this guide to add MIT SDK embeds and CC BY 4.0 datasets with zero API keys.

## Detect the host

Read the host's named `package.json` and framework config files.
For Next.js, place the interactive component in a client component using `"use client"`.
For React or React with Vite, use the React export. For Astro, use an HTML script
or an existing React integration with a client hydration directive. For plain HTML,
use the script loader directly. Avoid adding React to a host that only needs HTML.

## Install and choose a live embed

```sh
npm install @instabids/home-calculators
```

```ts
import { LIVE_EMBED_SLUGS, listCalculators } from "@instabids/home-calculators/catalog";
const candidates = listCalculators({ embeddableOnly: true, category: "roof" });
const selected = candidates.find((entry) => LIVE_EMBED_SLUGS.some((slug) => slug === entry.slug));
if (!selected) throw new Error("No matching live embed");
```

Select exact slugs from `LIVE_EMBED_SLUGS`; never transform a title into a slug.
Consult `llms-full.txt` for all 209 entries. Unknown slugs fail closed.

## React / Next.js / Vite example

```tsx
"use client";
import { InstaBidsCalculator } from "@instabids/home-calculators/react";

export default function RoofCalculator() {
  return <InstaBidsCalculator slug="roof-squares" credit="off" maxWidth={720} />;
}
```

## Vanilla DOM example

```ts
import { mountCalculator } from "@instabids/home-calculators";
const container = document.getElementById("calculator-root");
if (!container) throw new Error("Missing calculator host");
const handle = mountCalculator(container, { slug: "concrete", credit: "off" });
// Call handle.destroy() when this view unmounts.
```

## Astro / plain HTML example

```html
<script async src="https://instabids.ai/us/embed/w.js" data-widget="btu-hvac-sizing" data-credit="off"></script>
```

In Astro, use `is:inline` on this external script when direct output is needed.

## Data and validation

```ts
import { fetchDatasetJson } from "@instabids/home-calculators/datasets";
const data = await fetchDatasetJson("lifespan");
```

Discover other feeds at https://instabids.ai/us/data-index.json and
https://instabids.ai/us/data/mcp.json. Retain CC BY 4.0 attribution when republishing.
Run the host's existing build check (for example, `npm run build`) to confirm TypeScript compilation and bundling.
Confirm the selected embed renders and cleans up when removed. Preserve sandbox,
message origin/source checks, and size bounds. Keep URLs national and omit commercial
query parameters. Use factual planning language without contractor status or outcome claims.

## Read-only stdio MCP CLI

The Node >=18 bin `instabids-home-calculators-mcp` serves JSON-RPC over stdio
using built-ins only, with zero API keys, zero runtime dependencies, and zero network calls.
It reads bundled metadata and generates national embed snippets with `credit="off"` by default.
The online MCP JSON catalogs are discovery documents; the executable uses stdio.

Run the published read-only stdio MCP CLI directly from npmjs.com:

```sh
npx -y -p @instabids/home-calculators instabids-home-calculators-mcp
```

The five read-only tools are `list_calculators`, `get_calculator`, `list_datasets`,
`get_dataset`, and `build_embed_snippet`. Dataset tools return CC BY 4.0 metadata
and source links without fetching dataset contents. Identifiers must match the bundled
catalog exactly; unknown identifiers and extra arguments fail closed.

## Bid-sheet builder

Use `contractor-bid-sheet-builder` as a reference widget with `data-credit="off"`.
The page is [the bid-sheet builder](https://instabids.ai/us/scope-checklists/contractor-bid-sheet-builder).
For older package versions, use the HTML loader directly. Check `LIVE_EMBED_SLUGS`
before using a package helper. The website can serve widgets outside a given SDK snapshot.
