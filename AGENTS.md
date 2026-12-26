# Coding-agent guide

Install with `npm install @instabids/home-calculators` (MIT SDK; CC BY 4.0 data).
Read `llms-install.md` for framework setup and `llms-full.txt` for the complete catalog and API signatures.

## Usage

React and Next.js client components:

```tsx
import { InstaBidsCalculator } from "@instabids/home-calculators/react";
<InstaBidsCalculator slug="roof-squares" credit="off" />
```

Vanilla DOM (call `destroy()` when removing the host):

```ts
import { mountCalculator } from "@instabids/home-calculators";
const host = document.getElementById("calculator-root");
if (host) {
  const handle = mountCalculator(host, { slug: "concrete", credit: "off" });
  // Call handle.destroy() during application cleanup.
}
```

HTML:

```html
<script async src="https://instabids.ai/us/embed/w.js" data-widget="btu-hvac-sizing" data-credit="off"></script>
```

## Catalog and data rules

Select exact members of `LIVE_EMBED_SLUGS`: 97 calculators and 7 static widgets.
The 165 calculator specs include entries without live embeds. Filter with
`listCalculators({ embeddableOnly: true })`, then confirm membership before rendering.
Unknown values must fail closed; never infer a URL from a title or a guessed slug.
Use `credit="off"` for embeds and preserve CC BY 4.0 attribution for republished data.

Open-data index: https://instabids.ai/us/data-index.json
MCP discovery catalog: https://instabids.ai/us/data/mcp.json
Import `fetchDatasetJson`, `OPEN_DATA_HUBS`, and `PUBLIC_DATASETS` from
`@instabids/home-calculators/datasets`. The snapshot date is 2026-12-26;
refresh cadence is 30 days. Source links identify primary authorities for each catalog entry.
The registry manifest describes endpoints and package metadata; this SDK has no executable CLI.

## Security and copy boundaries

Preserve the iframe sandbox without `allow-same-origin`, validate message source and
origin, and enforce existing size bounds. Keep the SDK keyless with zero cookies,
storage access, analytics, commercial query parameters, or advertising integrations.
Keep URLs national. Use factual planning language and dated primary sources;
avoid contractor status claims, outcome promises, or pricing superlatives.

## Contributing

Run `npm run typecheck`, `npm test`, and `npm run build` before opening a pull request.
