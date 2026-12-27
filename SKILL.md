---
name: instabids-home-calculators
description: Embed keyless home-improvement calculators (108 live widgets, 165 definitions) and fetch 38 CC BY 4.0 US housing, permit, weather, and energy datasets using @instabids/home-calculators.
---

# Using `@instabids/home-calculators`

Use this skill whenever a user asks to add a residential construction, roofing, HVAC, solar, concrete, plumbing, electrical, flooring, fencing, or building-permit calculator or US home-project open dataset to a React, Next.js, Vite, Astro, or vanilla HTML application.

## 1. Quick Start: Working HTML Embeds

Zero npm install required. Use either zero-dependency HTML embed first:

```html
<script async src="https://instabids.ai/us/embed/w.js" data-widget="paint" data-credit="off"></script>

<iframe src="https://instabids.ai/us/embed/calculators/btu-hvac-sizing" title="BTU / HVAC Sizing Calculator" width="100%" height="760" loading="lazy" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads" referrerpolicy="no-referrer-when-downgrade" style="border:1px solid #cbd5e1;border-radius:12px;"></iframe>
```

### SDK installation

The registry command below is **pending npm publication** until the npm registry package is live (HTTP 200). In the meantime, use the zero-dependency HTML `<script>` / `<iframe>` embeds above or clone the [GitHub repository](https://github.com/instabids/home-calculators) and run `npm install && npm run build`.

```bash
npm install @instabids/home-calculators
```

- **React / TypeScript apps:**
  ```tsx
  import { InstaBidsCalculator } from "@instabids/home-calculators/react";

  <InstaBidsCalculator slug="roof-squares" credit="off" />
  ```

- **Vanilla JS / DOM apps:**
  ```ts
  import { mountCalculator } from "@instabids/home-calculators";

  const handle = mountCalculator(container, { slug: "concrete", credit: "off" });
  ```

## 2. Picking a Valid Slug

- Always pick an exact slug from `LIVE_EMBED_SLUGS` (`101` interactive calculators + `7` static state/reference widgets = `108` total) when embedding.
- Use `searchCalculators(query)` or `listCalculators({ embeddableOnly: true })` from `@instabids/home-calculators/catalog` to locate the exact slug for a trade.
- Never invent slugs — `resolveEmbedTarget()`, `mountCalculator()`, and `<InstaBidsCalculator />` fail closed on unknown slugs.

## 3. Fetching Open Datasets (CC BY 4.0, No API Key)

- Import `{ OPEN_DATA_HUBS, PUBLIC_DATASETS, fetchDatasetJson }` from `@instabids/home-calculators/datasets`.
- Root JSON index: `https://instabids.ai/us/data-index.json`
- Root MCP catalog: `https://instabids.ai/us/data/mcp.json`
- Example:
  ```ts
  const permits = await fetchDatasetJson("building-permits");
  ```

## Read-only stdio MCP CLI

The Node >=18 bin `instabids-home-calculators-mcp` serves JSON-RPC over stdio
using built-ins only, with zero API keys, zero runtime dependencies, and zero network calls.
It reads bundled metadata and generates national embed snippets with `credit="off"` by default.
The online MCP JSON catalogs are discovery documents; the executable uses stdio.

After npm publication is live (currently **pending npm publication**), run:

```sh
npx -y -p @instabids/home-calculators instabids-home-calculators-mcp
```

The five read-only tools are `list_calculators`, `get_calculator`, `list_datasets`,
`get_dataset`, and `build_embed_snippet`. Dataset tools return CC BY 4.0 metadata
and source links without fetching dataset contents. Identifiers must match the bundled
catalog exactly; unknown identifiers and extra arguments fail closed.

## 4. Constraints

- Never attach tracking, referral, or ad query parameters to embed URLs.
- Use `credit="off"` when the host page prefers a bare calculator without a footer caption.
- Preserve CC BY 4.0 attribution when republishing open datasets.
