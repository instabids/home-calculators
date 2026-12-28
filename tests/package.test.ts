import { existsSync, readFileSync } from "node:fs";
import { PassThrough } from "node:stream";
import { once } from "node:events";
import { MCP_SERVER_VERSION, MCP_TOOLS, handleJsonRpcMessage, handleJsonRpcLine, startMcpStdioServer } from "../src/mcp.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  CATALOG_SNAPSHOT_DATE,
  DEFAULT_REFRESH_CADENCE_DAYS,
  CALCULATORS,
  CALCULATOR_SLUGS,
  EMBED_CALCULATOR_SLUGS,
  EMBED_LOADER_URL,
  IFRAME_SANDBOX,
  LIVE_EMBED_SLUGS,
  OPEN_DATA_HUBS,
  OPEN_DATA_LICENSE,
  OPEN_DATA_MCP_CATALOG_URL,
  OPEN_DATA_ROOT_INDEX_URL,
  PUBLIC_DATASETS,
  SITE_ORIGIN,
  STATIC_WIDGETS,
  STATIC_WIDGET_SLUGS,
  buildEmbedIframeUrl,
  buildIframeSnippet,
  buildScriptTagSnippet,
  clampMaxWidth,
  fetchDatasetJson,
  getCalculator,
  getEmbedTarget,
  getOpenDataHub,
  getPublicDataset,
  isEmbedCalculatorSlug,
  isLiveEmbedSlug,
  isStaticWidgetSlug,
  listCalculators,
  listPublicDatasets,
  mountCalculator,
  normalizeStateCode,
  resolveEmbedTarget,
  searchCalculators,
} from "../src/index.js";
import { InstaBidsCalculator } from "../src/react.js";

const DISCOVERY_FILES = [
  "README.md",
  "AGENTS.md",
  "CHANGELOG.md",
  "llms.txt",
  "llms-full.txt",
  "llms-install.md",
  "SKILL.md",
  ".agents/skills/instabids-home-calculators/SKILL.md",
  ".cursorrules",
  ".cursor/rules/instabids-home-calculators.mdc",
  "server.json",
  "context7.json",
] as const;

function readProjectFile(path: string): string {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

function referencedEmbedSlugs(text: string): string[] {
  const slugs: string[] = [];
  const popular = text.match(/### Popular Live Embed Slugs[^\n]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m)?.[1];
  if (popular) {
    for (const match of popular.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)*)`/g)) slugs.push(match[1]);
  }
  for (const pattern of [
    /\b(?:slug|data-widget)\s*=\s*["']([^"']+)["']/g,
    /\bslug\s*:\s*["']([^"']+)["']/g,
    /\b(?:buildScriptTagSnippet|buildIframeSnippet|buildEmbedIframeUrl|resolveEmbedTarget|getEmbedTarget)\s*\(\s*["']([^"']+)["']/g,
    /https:\/\/instabids\.ai\/us\/embed\/(?:calculators\/)?([a-z0-9]+(?:-[a-z0-9]+)*)(?=[?/#"'`\s),]|$)/g,
    /https:\/\/instabids\.ai\/us\/calculators\/([a-z0-9]+(?:-[a-z0-9]+)*)(?=[?#"'`\s),]|$)/g,
  ]) {
    for (const match of text.matchAll(pattern)) slugs.push(match[1]);
  }
  for (const line of text.split("\n")) {
    const idx = line.indexOf("Any slug from");
    if (idx >= 0) {
      for (const match of line.slice(idx).matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)*)`/g)) slugs.push(match[1]);
    }
  }
  return slugs;
}

describe("read-only stdio MCP server", () => {
  const pkg = JSON.parse(readProjectFile("package.json"));
  const rpc = (method: string, params?: unknown) => handleJsonRpcMessage({ jsonrpc: "2.0", id: 1, method, ...(params === undefined ? {} : { params }) });
  const call = (name: string, args: unknown = {}) => rpc("tools/call", { name, arguments: args });
  const payload = (name: string, args: unknown = {}): Record<string, unknown> => {
    const response = call(name, args);
    expect(response?.result?.isError).toBe(false);
    const result = response!.result!;
    expect(result.content).toEqual([{ type: "text", text: JSON.stringify(result.structuredContent) }]);
    return result.structuredContent as Record<string, unknown>;
  };

  it("initializes, pings and lists five read-only tools", () => {
    expect(rpc("initialize")).toEqual({ jsonrpc: "2.0", id: 1, result: {
      protocolVersion: "2025-06-18", capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "instabids-home-calculators", version: pkg.version },
    } });
    expect(rpc("ping")?.result).toEqual({});
    expect(rpc("tools/list")?.result).toEqual({ tools: MCP_TOOLS });
    expect(MCP_TOOLS.map((tool) => tool.name)).toEqual([
      "list_calculators", "get_calculator", "list_datasets", "get_dataset", "build_embed_snippet",
    ]);
    for (const tool of MCP_TOOLS) {
      expect(tool.annotations).toEqual({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
      expect(tool.inputSchema.additionalProperties).toBe(false);
    }
  });

  it("silences notifications and empty lines and rejects malformed requests", () => {
    expect(rpc("notifications/initialized")).toBeNull();
    expect(handleJsonRpcMessage({ jsonrpc: "2.0", method: "ping" })).toBeNull();
    expect(handleJsonRpcLine(" \t")).toBeNull();
    expect(handleJsonRpcLine("{")?.error?.code).toBe(-32700);
    expect(handleJsonRpcLine('{"jsonrpc":"2.0","id":"a","method":"ping"}')?.id).toBe("a");
    for (const value of [null, [], 1, {}, { jsonrpc: "1.0", id: 1, method: "ping" }, { jsonrpc: "2.0", id: {}, method: "ping" }]) {
      expect(handleJsonRpcMessage(value)?.error?.code).toBe(-32600);
    }
    expect(rpc("unknown")?.error?.code).toBe(-32601);
    expect(call("unknown")?.error?.code).toBe(-32602);
    expect(rpc("tools/call", { name: 3 })?.error?.code).toBe(-32602);
    expect(rpc("tools/call", [])?.error?.code).toBe(-32602);
  });

  it("reads exact calculators and static widgets and filters the catalog", () => {
    expect(payload("get_calculator", { slug: "window-blinds-curtain-sizing" })).toMatchObject({
      embeddable: true, embedUrl: "https://instabids.ai/us/embed/calculators/window-blinds-curtain-sizing",
    });
    expect(payload("get_calculator", { slug: "lifespan" })).toEqual(STATIC_WIDGETS.lifespan);
    const filtered = payload("list_calculators", { embeddableOnly: true, category: "interior" });
    expect(filtered.calculators).toEqual(listCalculators({ embeddableOnly: true, category: "interior" }));
    expect(filtered).toMatchObject({ liveEmbedCount: 209, total: (filtered.calculators as unknown[]).length, returned: (filtered.calculators as unknown[]).length });
    expect(payload("list_calculators", { query: "roof", limit: 2 })).toMatchObject({ returned: 2, calculators: searchCalculators("roof").slice(0, 2) });
    expect(payload("list_calculators")).toMatchObject({ total: 201, returned: 201 });
  });

  it("lists through the catalog boundary and supports both bid-sheet snippets", () => {
    for (const limit of [166, CALCULATORS.length]) {
      const response = payload("list_calculators", { limit });
      expect(response.returned).toBe(limit);
      expect(response.total).toBe(CALCULATORS.length);
      expect(response.calculators).toEqual(CALCULATORS.slice(0, limit));
    }
    expect(call("list_calculators", { limit: CALCULATORS.length + 1 })?.result?.isError).toBe(true);
    const slug = "contractor-bid-sheet-builder";
    expect(payload("get_calculator", { slug })).toMatchObject({
      canonicalPath: "/us/scope-checklists/contractor-bid-sheet-builder",
      embedPath: "/us/embed/contractor-bid-sheet-builder",
      heightKey: "instabidsBidSheetHeight", defaultHeight: 720,
    });
    expect(payload("build_embed_snippet", { slug, mode: "script", credit: "off" }).snippet).toContain('data-widget="contractor-bid-sheet-builder"');
    expect(payload("build_embed_snippet", { slug, mode: "iframe", credit: "off" }).snippet).toContain('src="https://instabids.ai/us/embed/contractor-bid-sheet-builder"');
    for (const key of LIVE_EMBED_SLUGS) {
      expect(getEmbedTarget(key)?.slug).toBe(key);
      expect(buildScriptTagSnippet(key, { credit: "off" })).toContain(`data-widget="${key}"`);
      expect(buildIframeSnippet(key, { credit: "off" })).toContain(`src="${SITE_ORIGIN}${getEmbedTarget(key)!.embedPath}"`);
    }
  });

  it("reads local dataset and hub metadata with license and snapshot details", () => {
    expect(payload("list_datasets")).toEqual({
      datasets: PUBLIC_DATASETS, total: 38, returned: 38, totalDatasets: 38, totalHubs: 26,
      license: "CC BY 4.0", snapshotDate: "2026-12-26", refreshCadenceDays: 30,
      rootIndexUrl: OPEN_DATA_ROOT_INDEX_URL,
    });
    expect(payload("get_dataset", { id: "lifespan" })).toEqual(getOpenDataHub("lifespan"));
    expect(payload("get_dataset", { id: "epa-county-radon-zones" })).toEqual(getPublicDataset("epa-county-radon-zones"));
    const matches = listPublicDatasets({ domain: "Building Permits", trade: "roofing" });
    expect(payload("list_datasets", { domain: "Building Permits", trade: "roofing", limit: 1 })).toMatchObject({ datasets: matches.slice(0, 1), total: matches.length });
  });

  it("builds national snippets with credit off by default for both modes", () => {
    const slug = "window-blinds-curtain-sizing";
    const iframe = payload("build_embed_snippet", { slug });
    expect(iframe).toEqual({ slug, mode: "iframe", credit: "off", embedUrl: getCalculator(slug)!.embedUrl, canonicalUrl: getCalculator(slug)!.canonicalUrl, snippet: buildIframeSnippet(slug, { credit: "off" }) });
    const script = payload("build_embed_snippet", { slug, mode: "script" });
    expect(script).toMatchObject({ credit: "off", snippet: buildScriptTagSnippet(slug, { credit: "off" }) });
    expect(script.snippet).toContain('data-credit="off"');
    for (const entry of [iframe, script]) expect(entry.snippet).not.toMatch(/state|utm_|[?&]ref=|data-ad/);
    const options = { credit: "on" as const, maxWidth: 320, view: "ranking" as const, title: 'A "title" <&>' };
    expect(payload("build_embed_snippet", { slug: "lifespan", ...options }).snippet).toBe(buildIframeSnippet("lifespan", options));
    expect(payload("build_embed_snippet", { slug: "lifespan", mode: "script", ...options }).snippet).toBe(buildScriptTagSnippet("lifespan", options));
  });

  it("fails closed on unknown identifiers, extra properties and invalid argument values", () => {
    for (const value of ["not-a-real-slug", "https://example.com", "../paint", "paint ", "paint\n", "paint\r\n", "PAINT", "paint?x=1"]) {
      for (const name of ["get_calculator", "build_embed_snippet"]) expect(call(name, { slug: value })?.result?.isError).toBe(true);
    }
    expect(call("build_embed_snippet", { slug: "unknown-widget" })?.result?.isError).toBe(true);
    for (const id of ["https://evil.example", "../lifespan", " lifespan", "lifespan\n", "unknown"]) expect(call("get_dataset", { id })?.result?.isError).toBe(true);
    for (const tool of MCP_TOOLS) expect(call(tool.name, { extra: true })?.result?.isError).toBe(true);
    for (const args of [{}, null, [], { slug: 4 }, { slug: "paint", state: "FL" }, { slug: "paint", mode: "other" }, { slug: "paint", credit: "other" }, { slug: "paint", view: "other" }, { slug: "paint", maxWidth: 319 }, { slug: "paint", maxWidth: 1201 }, { slug: "paint", maxWidth: 400.5 }, { slug: "paint", title: "a".repeat(161) }]) {
      expect(call("build_embed_snippet", args)?.result?.isError).toBe(true);
    }
    for (const limit of [0, 202, 1.5, "1", null]) expect(call("list_calculators", { limit })?.result?.isError).toBe(true);
    for (const limit of [0, 101, 2.5]) expect(call("list_datasets", { limit })?.result?.isError).toBe(true);
    expect(call("list_calculators", { embeddableOnly: "true" })?.result?.isError).toBe(true);
  });

  it("writes only JSON-RPC lines over UTF-8 stdio and emits nothing for notifications", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    let stdout = "";
    output.setEncoding("utf8");
    output.on("data", (chunk: string) => { stdout += chunk; });
    startMcpStdioServer(input, output);
    const finished = once(input, "end");
    input.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\r\n\n');
    expect(stdout).toBe("");
    const lines = [JSON.stringify({ jsonrpc: "2.0", id: 1, method: "ping" }), "{", JSON.stringify({ jsonrpc: "2.0", id: "été", method: "ping" })];
    const bytes = Buffer.from(lines.join("\r\n") + "\n");
    for (const byte of bytes) input.write(Buffer.from([byte]));
    input.end();
    await finished;
    expect(stdout).toBe(lines.map((line) => JSON.stringify(handleJsonRpcLine(line)) + "\n").join(""));
  });
});

describe("@instabids/home-calculators catalog", () => {
  it("exposes all 201 unique calculators and all 209 supported embeds (201 calculators + 8 reference widgets)", () => {
    expect(CALCULATORS).toHaveLength(201);
    expect(CALCULATOR_SLUGS).toHaveLength(201);
    expect(new Set(CALCULATOR_SLUGS).size).toBe(201);

    expect(EMBED_CALCULATOR_SLUGS).toHaveLength(201);
    expect(STATIC_WIDGET_SLUGS).toHaveLength(8);
    expect(LIVE_EMBED_SLUGS).toHaveLength(209);
    expect(new Set(LIVE_EMBED_SLUGS).size).toBe(209);

    const embeddable = listCalculators({ embeddableOnly: true });
    expect(embeddable).toHaveLength(201);
    const newlyLive = ["basement-finishing-materials", "custom-closet-shelving-sizing", "plantation-shutter-sizing", "window-blinds-curtain-sizing"];
    expect(new Set(EMBED_CALCULATOR_SLUGS)).toEqual(new Set(CALCULATOR_SLUGS));
    for (const slug of newlyLive) {
      expect(getCalculator(slug)).toMatchObject({ embeddable: true, embedUrl: `${SITE_ORIGIN}/us/embed/calculators/${slug}` });
    }

    for (const calc of CALCULATORS) {
      expect(calc.canonicalUrl).toBe(`${SITE_ORIGIN}/us/calculators/${calc.slug}`);
      if (calc.embeddable) {
        expect(calc.embedUrl).toBe(`${SITE_ORIGIN}/us/embed/calculators/${calc.slug}`);
        expect(isEmbedCalculatorSlug(calc.slug)).toBe(true);
        expect(isLiveEmbedSlug(calc.slug)).toBe(true);
      } else {
        expect(calc.embedUrl).toBeNull();
      }
    }

    for (const slug of STATIC_WIDGET_SLUGS) {
      const spec = STATIC_WIDGETS[slug];
      expect(spec.embedUrl.startsWith(`${SITE_ORIGIN}/us/embed/`)).toBe(true);
      expect(isStaticWidgetSlug(slug)).toBe(true);
      expect(isLiveEmbedSlug(slug)).toBe(true);
    }
  });

  it("supports lookup, category filtering, and multi-token search", () => {
    expect(getCalculator("roof-squares")?.shortName).toBeTruthy();
    expect(getCalculator("ROOF-SQUARES")?.slug).toBe("roof-squares");
    expect(getCalculator("nonexistent-tool")).toBeUndefined();

    const roofMatches = searchCalculators("roof");
    expect(roofMatches.length).toBeGreaterThanOrEqual(5);
    expect(roofMatches.some((c) => c.slug === "roof-squares")).toBe(true);

    const hvacEmbeds = listCalculators({ embeddableOnly: true, category: "hvac" });
    expect(hvacEmbeds.length).toBeGreaterThanOrEqual(3);
    expect(hvacEmbeds.every((c) => c.embeddable)).toBe(true);
  });
});

describe("@instabids/home-calculators open datasets (CC BY 4.0)", () => {
  it("exposes 26 open-data hubs and all 38 unique CC BY 4.0 public-record datasets", () => {
    expect(OPEN_DATA_LICENSE.name).toBe("CC BY 4.0");
    expect(OPEN_DATA_ROOT_INDEX_URL).toBe("https://instabids.ai/us/data-index.json");
    expect(OPEN_DATA_MCP_CATALOG_URL).toBe("https://instabids.ai/us/data/mcp.json");

    expect(OPEN_DATA_HUBS).toHaveLength(26);
    expect(new Set(OPEN_DATA_HUBS.map((h) => h.slug)).size).toBe(26);
    for (const hub of OPEN_DATA_HUBS) {
      expect(hub.license).toBe("CC BY 4.0");
      expect(hub.endpoints.json.startsWith(SITE_ORIGIN)).toBe(true);
      expect(hub.endpoints.csv.startsWith(SITE_ORIGIN)).toBe(true);
      expect(hub.primaryFields.length).toBeGreaterThanOrEqual(4);
    }

    expect(PUBLIC_DATASETS).toHaveLength(38);
    expect(new Set(PUBLIC_DATASETS.map((d) => d.id)).size).toBe(38);
    for (const ds of PUBLIC_DATASETS) {
      expect(ds.license).toBe("CC BY 4.0");
      expect(getOpenDataHub(ds.hubSlug), ds.id).toBeDefined();
      expect(ds.endpoints.json.startsWith(SITE_ORIGIN)).toBe(true);
      expect(ds.endpoints.csv.startsWith(SITE_ORIGIN)).toBe(true);
      expect(ds.schemaFields.length).toBeGreaterThanOrEqual(4);
    }

    expect(getPublicDataset("nws-active-weather-alerts")?.hubSlug).toBe("urgent-home-repair-protection");
    expect(listPublicDatasets({ domain: "Building Permits" }).length).toBeGreaterThanOrEqual(5);
    expect(listPublicDatasets({ trade: "roofing" }).length).toBeGreaterThanOrEqual(5);
  });

  it("fetches datasets offline with injected fetchImpl and rejects non-instabids.ai origins", async () => {
    const calls: string[] = [];
    const mockFetch = async (url: string) => {
      calls.push(url);
      return {
        ok: true,
        status: 200,
        async json() {
          return { ok: true, url };
        },
      };
    };

    const resHub = await fetchDatasetJson<{ ok: boolean; url: string }>("lifespan", mockFetch);
    expect(resHub.url).toBe("https://instabids.ai/us/lifespan/data.json");

    const resDs = await fetchDatasetJson<{ ok: boolean; url: string }>("epa-county-radon-zones", mockFetch);
    expect(resDs.url).toBe("https://instabids.ai/us/home-health-radon-lead-hoa-rules/data.json");

    const resIdx = await fetchDatasetJson<{ ok: boolean; url: string }>("data-index", mockFetch);
    expect(resIdx.url).toBe("https://instabids.ai/us/data-index.json");

    expect(calls).toHaveLength(3);

    await expect(fetchDatasetJson("https://example.com/evil.json", mockFetch)).rejects.toThrow(
      /only permits https:\/\/instabids\.ai/,
    );
    await expect(fetchDatasetJson("unknown-slug", mockFetch)).rejects.toThrow(/Unknown InstaBids dataset/);
  });
});

describe("@instabids/home-calculators snippets, mountCalculator & React SSR", () => {
  it("builds clean keyless iframe URLs and <script>/<iframe> snippets with credit=off and zero referral/tracking params", () => {
    expect(EMBED_LOADER_URL).toBe("https://instabids.ai/us/embed/w.js");
    expect(normalizeStateCode(" fl ")).toBe("FL");
    expect(normalizeStateCode("invalid")).toBe("");
    expect(clampMaxWidth(200, 720)).toBe(320);
    expect(clampMaxWidth(5000, 720)).toBe(1200);

    const calcUrl = buildEmbedIframeUrl("roof-squares", { state: "fl", view: "table" });
    expect(calcUrl).toBe("https://instabids.ai/us/embed/calculators/roof-squares?state=FL");

    const staticUrl = buildEmbedIframeUrl("deposit-limits", { state: "tx", view: "ranking" });
    expect(staticUrl).toBe("https://instabids.ai/us/embed/deposit-limits?state=TX&view=ranking");

    const scriptOff = buildScriptTagSnippet("roof-squares", { state: "FL", credit: "off", maxWidth: 760 });
    expect(scriptOff).toBe(
      '<script async src="https://instabids.ai/us/embed/w.js" data-widget="roof-squares" data-state="FL" data-max-width="760" data-credit="off"></script>',
    );
    expect(scriptOff).not.toMatch(/partner|utm_|[?&]ref=|affiliate/i);

    const iframeOff = buildIframeSnippet("concrete", { credit: "off" });
    expect(iframeOff).toContain('src="https://instabids.ai/us/embed/calculators/concrete"');
    expect(iframeOff).toContain(`sandbox="${IFRAME_SANDBOX}"`);
    expect(iframeOff).not.toContain("Tool by");

    const iframeOn = buildIframeSnippet("concrete", { credit: "on" });
    expect(iframeOn).toContain('Tool by <a href="https://instabids.ai/us/calculators/concrete"');

    expect(() => resolveEmbedTarget("not-a-real-widget")).toThrow(/Unknown InstaBids embed slug/);
    expect(getEmbedTarget("not-a-real-widget")).toBeUndefined();
  });

  it("mounts in vanilla DOM, resizes only on trusted origin/source postMessage, and cleans up on destroy()", () => {
    const listeners: Array<(ev: MessageEvent) => void> = [];
    const fakeFrameWindow = {} as Window;
    const makeNode = (tagName: string) => {
      const attrs = new Map<string, string>();
      const children: unknown[] = [];
      const node: Record<string, unknown> = {
        tagName,
        style: {} as Record<string, string>,
        children,
        parentNode: null as unknown,
        contentWindow: tagName === "iframe" ? fakeFrameWindow : undefined,
        setAttribute(k: string, v: string) {
          attrs.set(k, v);
        },
        getAttribute(k: string) {
          return attrs.get(k) ?? null;
        },
        appendChild(child: Record<string, unknown>) {
          child.parentNode = node;
          children.push(child);
          return child;
        },
        removeChild(child: Record<string, unknown>) {
          const idx = children.indexOf(child);
          if (idx >= 0) children.splice(idx, 1);
          child.parentNode = null;
          return child;
        },
      };
      return node;
    };

    const fakeDoc = {
      defaultView: {
        addEventListener(type: string, fn: (ev: MessageEvent) => void) {
          if (type === "message") listeners.push(fn);
        },
        removeEventListener(type: string, fn: (ev: MessageEvent) => void) {
          if (type === "message") {
            const idx = listeners.indexOf(fn);
            if (idx >= 0) listeners.splice(idx, 1);
          }
        },
      },
      createElement: makeNode,
      createTextNode(text: string) {
        return { nodeType: 3, textContent: text };
      },
    };

    const container: Record<string, unknown> = { ...makeNode("div"), ownerDocument: fakeDoc };
    const handle = mountCalculator(container as unknown as HTMLElement, {
      slug: "btu-hvac-sizing",
      state: "FL",
      credit: "off",
      maxWidth: 740,
    });

    expect(handle.slug).toBe("btu-hvac-sizing");
    expect(handle.iframeUrl).toBe("https://instabids.ai/us/embed/calculators/btu-hvac-sizing?state=FL");
    expect((handle.element as unknown as { children: unknown[] }).children).toHaveLength(1);
    expect(listeners).toHaveLength(1);

    // Untrusted origin is ignored
    listeners[0]({
      source: fakeFrameWindow,
      origin: "https://evil.example",
      data: { type: "ib-embed-height", height: 920 },
    } as unknown as MessageEvent);
    expect(handle.iframe.style.height).toBe("760px");

    // Trusted origin resizes cleanly
    listeners[0]({
      source: fakeFrameWindow,
      origin: SITE_ORIGIN,
      data: { type: "ib-embed-height", height: 920 },
    } as unknown as MessageEvent);
    expect(handle.iframe.style.height).toBe("920px");

    // Out-of-bounds height is ignored
    listeners[0]({
      source: fakeFrameWindow,
      origin: SITE_ORIGIN,
      data: { type: "ib-embed-height", height: 99999 },
    } as unknown as MessageEvent);
    expect(handle.iframe.style.height).toBe("920px");

    handle.destroy();
    expect(listeners).toHaveLength(0);
    expect((container["children"] as unknown[]).length).toBe(0);
  });

  it("renders SSR-safe <InstaBidsCalculator /> with credit=off and default credit=on", () => {
    const htmlOff = renderToStaticMarkup(
      createElement(InstaBidsCalculator, {
        slug: "roof-squares",
        state: "FL",
        credit: "off",
        maxWidth: 700,
      }),
    );
    expect(htmlOff).toContain('src="https://instabids.ai/us/embed/calculators/roof-squares?state=FL"');
    expect(htmlOff).toContain(`sandbox="${IFRAME_SANDBOX}"`);
    expect(htmlOff).toContain("max-width:700px");
    expect(htmlOff).not.toContain("Tool by");

    const htmlOn = renderToStaticMarkup(
      createElement(InstaBidsCalculator, {
        slug: "deposit-limits",
        view: "table",
      }),
    );
    expect(htmlOn).toContain('src="https://instabids.ai/us/embed/deposit-limits?view=table"');
    expect(htmlOn).toContain('href="https://instabids.ai/us/contractor-deposit-limits"');
    expect(htmlOn).toContain(">InstaBids</a>");
    expect(htmlOn).not.toMatch(/partner|utm_|[?&]ref=|affiliate/i);
  });

  it("enforces zero held-state URLs and zero Guard #22/#24/#26/#41 strings in catalog and dataset exports", () => {
    const corpus = [
      JSON.stringify({ CALCULATORS, STATIC_WIDGETS, OPEN_DATA_HUBS, PUBLIC_DATASETS }),
      ...DISCOVERY_FILES.map(readProjectFile),
    ].join("\n");
    expect(corpus).not.toMatch(/\/(?:ut|nj|ct|ri|id|utah|new-jersey|connecticut|rhode-island|idaho)(?=[/"'?#.\s]|$)/i);
    expect(corpus).not.toMatch(/[?&](?:state|state_code)=(?:ut|nj|ct|ri|id)(?=[&#"'\s]|$)/i);
    expect(corpus).not.toMatch(/\b(?:verified|vetted|screened|licensed|approved|guarant(?:ee|ees|eed|y)|cheapest|lowest|in your area|seed round|series a|valuation|backed by|free)\b/i);
  });
});


describe("discovery and publication contracts", () => {
  it("preserves FRIDAY #659484 HTML-first live npm guidance", () => {
    for (const path of ["README.md", "SKILL.md", ".agents/skills/instabids-home-calculators/SKILL.md"]) {
      const text = readProjectFile(path);
      const installIndex = text.indexOf("npm install @instabids/home-calculators");
      expect(installIndex, path).toBeGreaterThanOrEqual(0);
      const firstBlock = text.match(/```html\n([\s\S]*?)\n```/);
      expect(firstBlock, path).not.toBeNull();
      expect(firstBlock!.index, path).toBe(text.indexOf("```"));
      expect(firstBlock!.index!, path).toBeLessThan(installIndex);
      expect(firstBlock![1], path).toContain('<script async src="https://instabids.ai/us/embed/w.js" data-widget="paint" data-credit="off"></script>');
      expect(firstBlock![1], path).toContain('<iframe src="https://instabids.ai/us/embed/calculators/btu-hvac-sizing"');
      expect(firstBlock![1], path).toContain(`sandbox="${IFRAME_SANDBOX}"`);
      expect(firstBlock![1], path).not.toContain("allow-same-origin");

      const quickStart = text.match(/^## (?:Quick Start|1\. Quick Start)[^\n]*\n([\s\S]*?)(?=^## (?:Copy-Paste|2\.)|$(?![\s\S]))/m);
      expect(quickStart, path).not.toBeNull();
      const examples = [...quickStart![1].matchAll(/^[ \t]*```[^\n]*\n([\s\S]*?)\n[ \t]*```/gm)];
      expect(examples.length, path).toBeGreaterThan(0);
      for (const example of examples) {
        expect(example[1], path).not.toMatch(/\b(?:data-state\s*=|state\s*=\s*["']|state\s*:)/);
      }
    }
    for (const path of [
      "README.md",
      "SKILL.md",
      ".agents/skills/instabids-home-calculators/SKILL.md",
      "context7.json",
      "AGENTS.md",
      "llms.txt",
      "llms-full.txt",
      "llms-install.md",
    ]) {
      expect(readProjectFile(path), path).not.toMatch(/pending npm publication/i);
    }
    for (const path of ["README.md", "SKILL.md", ".agents/skills/instabids-home-calculators/SKILL.md", "context7.json"]) {
      const text = readProjectFile(path);
      expect(text, path).toContain("npmjs.com");
      expect(text, path).toContain("npx -y -p @instabids/home-calculators instabids-home-calculators-mcp");
    }
    const context = JSON.parse(readProjectFile("context7.json")) as { rules: string[] };
    for (const rule of context.rules) {
      expect(rule.length, rule).toBeLessThanOrEqual(255);
    }
    for (const path of DISCOVERY_FILES) {
      expect(readProjectFile(path), path).not.toMatch(/install directly from|npm install git\+/i);
    }
  });

  it("only references live embed slugs in agent guides and examples", () => {
    const live = new Set<string>(LIVE_EMBED_SLUGS);
    for (const path of DISCOVERY_FILES) {
      for (const slug of referencedEmbedSlugs(readProjectFile(path))) {
        expect(live.has(slug), `${path}: ${slug}`).toBe(true);
      }
    }
    const fullReference = readProjectFile("llms-full.txt");
    for (const slug of LIVE_EMBED_SLUGS) {
      expect(fullReference, slug).toContain(`"slug": "${slug}"`);
    }
    const block = fullReference.match(/```json\n([\s\S]*?)\n```/)?.[1];
    expect(block).toBeDefined();
    const reference = JSON.parse(block!);
    expect(reference.liveCalculators.map((entry: { slug: string }) => entry.slug)).toEqual(EMBED_CALCULATOR_SLUGS);
    expect(reference.liveCalculators).toEqual(EMBED_CALCULATOR_SLUGS.map((slug) => {
      const entry = getCalculator(slug)!;
      return { slug, title: entry.title, category: entry.category, embedUrl: entry.embedUrl, canonicalUrl: entry.canonicalUrl };
    }));
    expect(reference.CATALOG_SNAPSHOT_DATE).toBe(CATALOG_SNAPSHOT_DATE);
    expect(reference.refreshCadenceDays).toBe(DEFAULT_REFRESH_CADENCE_DAYS);
    expect(reference.staticWidgets.map((entry: { slug: string }) => entry.slug)).toEqual(STATIC_WIDGET_SLUGS);
    expect(reference.openDataHubs).toEqual(OPEN_DATA_HUBS);
    expect(reference.publicDatasets).toEqual(PUBLIC_DATASETS);
    expect(readProjectFile(".agents/skills/instabids-home-calculators/SKILL.md")).toBe(readProjectFile("SKILL.md"));
  });

  it("publishes dated 30-day primary authority provenance for every entry", () => {
    expect(CATALOG_SNAPSHOT_DATE).toBe("2026-12-26");
    expect(DEFAULT_REFRESH_CADENCE_DAYS).toBe(30);
    expect(OPEN_DATA_HUBS).toHaveLength(26);
    expect(PUBLIC_DATASETS).toHaveLength(38);
    for (const entry of [...OPEN_DATA_HUBS, ...PUBLIC_DATASETS]) {
      expect(entry.refreshCadenceDays).toBe(30);
      expect(entry.lastVerified).toBe("2026-12-26");
      const source = new URL(entry.sourceUrl);
      expect(source.protocol).toBe("https:");
      expect(source.hostname.endsWith(".gov")).toBe(true);
    }
  });

  it("ships registry, indexing, export and publication metadata with all discovery files", () => {
    const pkg = JSON.parse(readProjectFile("package.json"));
    const server = JSON.parse(readProjectFile("server.json"));
    const context = JSON.parse(readProjectFile("context7.json"));
    expect(pkg.license).toBe("MIT");
    expect(pkg.mcpName).toBe("ai.instabids/home-calculators");
    expect(pkg.publishConfig).toEqual({ access: "public", provenance: true });
    for (const name of ["llms.txt", "llms-full.txt", "package.json"]) {
      expect(pkg.exports[`./${name}`]).toBe(`./${name}`);
    }
    for (const name of [".", "./react", "./catalog", "./datasets", "./mcp"]) expect(pkg.exports[name]).toBeDefined();
    expect(server.$schema).toBe("https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json");
    expect(server.name).toBe(pkg.mcpName);
    expect(server.description.length).toBeLessThanOrEqual(100);
    expect(server.version).toBe(pkg.version);
    expect(server.remotes).toBeUndefined();
    expect(pkg.bin).toEqual({ "instabids-home-calculators-mcp": "./dist/esm/mcp-cli.js" });
    expect(MCP_SERVER_VERSION).toBe(pkg.version);
    expect(readProjectFile("llms-full.txt")).toContain('export declare const MCP_SERVER_VERSION = "' + pkg.version + '";');
    expect(server.packages).toEqual([{
      registryType: "npm", identifier: pkg.name, version: pkg.version, transport: { type: "stdio" },
    }]);
    expect(context.projectTitle).toBeTruthy();
    expect(context.description).toBeTruthy();
    for (const key of ["folders", "excludeFolders", "excludeFiles", "rules"]) expect(Array.isArray(context[key])).toBe(true);
    for (const path of [...DISCOVERY_FILES, "LICENSE"]) {
      expect(existsSync(new URL(`../${path}`, import.meta.url)), path).toBe(true);
      expect(pkg.files, path).toContain(path);
    }
    expect(pkg.files).toContain("dist");
    expect(existsSync(new URL("../.github/workflows/monthly-release.yml", import.meta.url))).toBe(true);
    expect(new Set(pkg.keywords).size).toBe(pkg.keywords.length);
    for (const word of ["realtor", "real-estate", "hoa", "contractor-website", "home-inspection", "calculator-widget", "nextjs", "mcp-server", "agent-skills"]) {
      expect(pkg.keywords).toContain(word);
    }
  });
});
