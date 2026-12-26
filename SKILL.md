---
name: instabids-home-calculators
description: Embed keyless home-improvement calculators (104 live widgets, 165 definitions) and fetch 38 CC BY 4.0 US housing, permit, weather, and energy datasets using @instabids/home-calculators.
---

# Using `@instabids/home-calculators`

Use this skill whenever a user asks to add a residential construction, roofing, HVAC, solar, concrete, plumbing, electrical, flooring, fencing, or building-permit calculator or US home-project open dataset to a React, Next.js, Vite, Astro, or vanilla HTML application.

## 1. Install or Embed Directly

- **React / TypeScript apps:**
  ```bash
  npm install @instabids/home-calculators
  ```
  ```tsx
  import { InstaBidsCalculator } from "@instabids/home-calculators/react";

  <InstaBidsCalculator slug="roof-squares" state="FL" credit="off" />
  ```

- **Vanilla JS / DOM apps:**
  ```ts
  import { mountCalculator } from "@instabids/home-calculators";

  const handle = mountCalculator(container, { slug: "concrete", credit: "off" });
  ```

- **Zero-dependency HTML:**
  ```html
  <script async src="https://instabids.ai/us/embed/w.js" data-widget="btu-hvac-sizing" data-credit="off"></script>
  ```

## 2. Picking a Valid Slug

- Always pick an exact slug from `LIVE_EMBED_SLUGS` (`97` interactive calculators + `7` static state/reference widgets = `104` total) when embedding.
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

## 4. Constraints

- Never attach tracking, referral, or ad query parameters to embed URLs.
- Use `credit="off"` when the host page prefers a bare calculator without a footer caption.
- Preserve CC BY 4.0 attribution when republishing open datasets.
