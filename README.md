# @instabids/home-calculators

Keyless React and vanilla JavaScript embeds for **165 home-improvement calculators** (**104 live iframe/script widgets** via `https://instabids.ai/us/embed/w.js`) and **38 CC BY 4.0 US open datasets** (housing, building permits, rebates, weather alerts, utility rates, and state building rules) from InstaBids.

- **MIT License** SDK & **CC BY 4.0** open data
- **Zero API keys, zero cookies, zero storage access, zero tracking beacons**
- **Optional credit caption** (`credit="off"` / `data-credit="off"` omits the footer link)
- **Dual ESM + CJS builds** with strict TypeScript types and zero runtime dependencies (`react` is an optional peer dependency)

## Install

```bash
npm install @instabids/home-calculators
```

## Quick Start

### 1. One-line HTML embed (no npm required)

```html
<script
  async
  src="https://instabids.ai/us/embed/w.js"
  data-widget="roof-squares"
  data-state="FL"
  data-credit="off"
></script>
```

### 2. React / Next.js / Remix / Vite

```tsx
import { InstaBidsCalculator } from "@instabids/home-calculators/react";

export function RoofEstimator() {
  return (
    <InstaBidsCalculator
      slug="roof-squares"
      state="FL"
      credit="off"
      maxWidth={720}
    />
  );
}
```

### 3. Vanilla JavaScript / TypeScript

```ts
import {
  mountCalculator,
  buildScriptTagSnippet,
  searchCalculators,
} from "@instabids/home-calculators";

const container = document.getElementById("calculator-root")!;
const handle = mountCalculator(container, {
  slug: "btu-hvac-sizing",
  state: "TX",
  credit: "off",
});

// Clean up when unmounting
handle.destroy();

// Or emit a copy-paste HTML <script> snippet
const html = buildScriptTagSnippet("concrete", { credit: "off" });

// Search all 165 calculator specs
const hvacTools = searchCalculators("hvac");
```

### 4. Fetch CC BY 4.0 Open Datasets (JSON, CSV, MCP)

```ts
import {
  OPEN_DATA_ROOT_INDEX_URL,
  OPEN_DATA_MCP_CATALOG_URL,
  PUBLIC_DATASETS,
  fetchDatasetJson,
  listPublicDatasets,
} from "@instabids/home-calculators/datasets";

// Root discovery endpoints (Access-Control-Allow-Origin: *)
console.log(OPEN_DATA_ROOT_INDEX_URL); // https://instabids.ai/us/data-index.json
console.log(OPEN_DATA_MCP_CATALOG_URL); // https://instabids.ai/us/data/mcp.json

// Filter 38 CC BY 4.0 public-record datasets by trade or domain
const permitDatasets = listPublicDatasets({ domain: "Building Permits" });

// Fetch any hub dataset directly in Node 18+ or the browser (no API key)
const lifespanData = await fetchDatasetJson("lifespan");
```

## Copy-Paste Prompts for AI Coding Agents

Drop one of these prompts directly into **Cursor**, **Lovable**, **Bolt**, **v0**, **Replit**, **Claude Code**, or **ChatGPT**:

### Cursor / Claude Code

```text
Install @instabids/home-calculators and render <InstaBidsCalculator slug="roof-squares" credit="off" /> from "@instabids/home-calculators/react" on the /roof-calculator page. Use searchCalculators() from "@instabids/home-calculators/catalog" to list matching roofing and gutter calculators in a sidebar.
```

### Lovable / Bolt / v0

```text
Add an interactive HVAC sizing calculator to this page using @instabids/home-calculators. Import { InstaBidsCalculator } from "@instabids/home-calculators/react" and mount <InstaBidsCalculator slug="btu-hvac-sizing" credit="off" maxWidth={760} /> inside a clean card layout.
```

### Replit / Vanilla HTML

```text
Add a keyless concrete slab and driveway calculator using <script async src="https://instabids.ai/us/embed/w.js" data-widget="concrete" data-credit="off"></script> and fetch supplemental open data from https://instabids.ai/us/data-index.json (CC BY 4.0).
```

### ChatGPT / MCP Research Agents

```text
Read https://instabids.ai/us/data-index.json and https://instabids.ai/us/data/mcp.json to discover InstaBids CC BY 4.0 JSON, CSV, and MCP endpoints for US home-component lifespans, building-permit portals, utility rates, and weather alerts.
```

## What Is Included

| Export Path | Contents |
|---|---|
| `@instabids/home-calculators` | `mountCalculator`, `buildScriptTagSnippet`, `buildIframeSnippet`, `buildEmbedIframeUrl`, plus all catalog & dataset exports |
| `@instabids/home-calculators/react` | `<InstaBidsCalculator />` SSR-safe React 18/19 component with origin-gated `postMessage` auto-resize |
| `@instabids/home-calculators/catalog` | All **165** typed calculator specs (`CALCULATORS`), **97** live calculator embed slugs (`EMBED_CALCULATOR_SLUGS`), **7** live static widgets (`STATIC_WIDGETS`) = **104 live embeds** (`LIVE_EMBED_SLUGS`), `getCalculator`, `listCalculators`, `searchCalculators` |
| `@instabids/home-calculators/datasets` | All **26** open-data JSON/CSV/MCP hub endpoints (`OPEN_DATA_HUBS`), all **38** CC BY 4.0 public-record source datasets (`PUBLIC_DATASETS`), `getOpenDataHub`, `getPublicDataset`, `listPublicDatasets`, `fetchDatasetJson` |

### Popular Live Embed Slugs (104 Total)

- **Roofing & Exterior:** `roof-squares`, `roof-pitch`, `metal-roof`, `flat-roof`, `tile-roof`, `roof-square-footage`, `roof-coating`, `soffit-fascia`, `gutter-downspout`, `gutter-guards`, `vinyl-siding`, `fiber-cement-siding`, `stucco`
- **HVAC, Energy & Electrical:** `btu-hvac-sizing`, `ac-tonnage`, `heat-pump-sizing`, `furnace-sizing`, `dehumidifier-sizing`, `generator-sizing`, `electrical-panel-load`, `ev-charger-sizing`, `recessed-lighting`, `geothermal-loop-sizing`, `solar-sizing`, `solar-battery-sizing`, `radiant-floor-heating`, `attic-insulation-sizing`, `spray-foam-insulation`, `bathroom-exhaust-fan`, `ceiling-fan-sizing`, `landscape-lighting`, `home-ethernet-cat6-cable-sizing`
- **Concrete, Framing & Sitework:** `concrete`, `cubic-yard`, `sonotube-concrete`, `rebar`, `concrete-walkway`, `concrete-driveway-replacement`, `stamped-concrete`, `concrete-sealer`, `asphalt`, `retaining-wall`, `paver-patio`, `french-drain`, `gravel`, `mulch`, `stud-framing`, `deck-boards`, `brick-block`, `shed-foundation`, `railing-baluster`, `driveway-sealcoating`
- **Plumbing, Water & Pools:** `water-heater-sizing`, `tankless-water-heater`, `water-softener-sizing`, `septic-tank-sizing`, `pool-volume`, `pool-resurfacing`, `basement-waterproofing`, `crawl-space-encapsulation`, `pond-volume-liner`, `pool-deck-resurfacing-materials`
- **Interior Finishes & Fencing:** `square-footage`, `paint`, `drywall`, `tile-grout-mortar`, `shower-tile`, `backsplash-tile`, `flooring-materials`, `hardwood-flooring`, `laminate-flooring`, `carpet`, `wallpaper`, `kitchen-countertop`, `kitchen-cabinets`, `wood-fence`, `vinyl-fence`, `chain-link-fence`, `aluminum-fence`
- **State & Reference Static Widgets (7):** `deposit-limits`, `lifespan`, `mechanics-lien`, `homeowner-rights`, `contractor-rules-by-state`, `hiring-a-contractor-rules-by-state`, `home-job-readiness-grade`

## Security & Sandbox Design

- Every embed renders inside a sandboxed `<iframe>` (`allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads` — never `allow-same-origin`).
- `postMessage` height resizing is strictly gated by `event.source === iframe.contentWindow` and `event.origin === "https://instabids.ai"` (or sandboxed `"null"`), clamped to `180–3200px`.
- Unknown slugs fail closed with an explicit `Error` rather than constructing unvalidated URLs.
- Zero cookies, zero `localStorage`, zero host-page analytics beacons, and zero referral parameters.

## AI Agent Discovery Files

This repository ships these discovery and release reference files:

- [`CHANGELOG.md`](./CHANGELOG.md)
- [`server.json`](./server.json)
- [`AGENTS.md`](./AGENTS.md)
- [`context7.json`](./context7.json)
- [`llms.txt`](./llms.txt)
- [`llms-full.txt`](./llms-full.txt)
- [`llms-install.md`](./llms-install.md)
- [`SKILL.md`](./SKILL.md)
- [`.cursorrules`](./.cursorrules)
- [`.cursor/rules/instabids-home-calculators.mdc`](./.cursor/rules/instabids-home-calculators.mdc)
- [`.agents/skills/instabids-home-calculators/SKILL.md`](./.agents/skills/instabids-home-calculators/SKILL.md)

## Availability

Homeowners anywhere in the US can post a job; once you send it, InstaBids finds contractors to bid on it.

## License

- SDK source code: [MIT License](./LICENSE)
- Open datasets (`instabids.ai/us/*/data.{json,csv}` & `mcp.json`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
