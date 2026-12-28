import { createInterface } from "node:readline";
import {
  CALCULATORS, LIVE_EMBED_SLUGS, SITE_ORIGIN, STATIC_WIDGETS, getCalculator, getEmbedTarget,
  isStaticWidgetSlug, listCalculators, searchCalculators,
} from "./catalog.js";
import {
  CATALOG_SNAPSHOT_DATE, DEFAULT_REFRESH_CADENCE_DAYS, OPEN_DATA_HUBS,
  OPEN_DATA_LICENSE, OPEN_DATA_ROOT_INDEX_URL, PUBLIC_DATASETS,
  getOpenDataHub, getPublicDataset, listPublicDatasets,
} from "./datasets.js";
import { buildIframeSnippet, buildScriptTagSnippet, type EmbedOptions } from "./index.js";

export const MCP_PROTOCOL_VERSION = "2025-06-18";
export const MCP_SERVER_NAME = "instabids-home-calculators";
export const MCP_SERVER_VERSION = "1.1.0";
export const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

interface PropertySchema {
  readonly type: "string" | "boolean" | "integer";
  readonly enum?: readonly string[];
  readonly minimum?: number;
  readonly maximum?: number;
  readonly maxLength?: number;
  readonly default?: string;
}

function tool(name: string, description: string, properties: Record<string, PropertySchema>, required: string[] = []) {
  return {
    name, description,
    inputSchema: { type: "object", properties, required, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  } as const;
}

export const MCP_TOOLS = [
  tool("list_calculators", "List local calculator specifications and live embed counts.", {
    category: { type: "string" }, embeddableOnly: { type: "boolean" }, query: { type: "string" },
    limit: { type: "integer", minimum: 1, maximum: CALCULATORS.length },
  }),
  tool("get_calculator", "Get a local calculator or static widget by exact slug.", {
    slug: { type: "string" },
  }, ["slug"]),
  tool("list_datasets", "List local CC BY 4.0 dataset metadata without fetching data.", {
    domain: { type: "string" }, trade: { type: "string" }, limit: { type: "integer", minimum: 1, maximum: 100 },
  }),
  tool("get_dataset", "Get local dataset or hub metadata by exact identifier.", {
    id: { type: "string" },
  }, ["id"]),
  tool("build_embed_snippet", "Build a national sandboxed embed snippet for a live slug.", {
    slug: { type: "string" }, mode: { type: "string", enum: ["iframe", "script"], default: "iframe" },
    credit: { type: "string", enum: ["off", "on"], default: "off" },
    maxWidth: { type: "integer", minimum: 320, maximum: 1200 },
    view: { type: "string", enum: ["table", "ranking"] }, title: { type: "string", maxLength: 160 },
  }, ["slug"]),
] as const;

type JsonRpcId = string | number | null;
export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: JsonRpcId;
  result?: Record<string, unknown>;
  error?: { code: number; message: string };
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function error(id: JsonRpcId, code: number, message: string): JsonRpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

function validateArguments(definition: (typeof MCP_TOOLS)[number], raw: unknown): Record<string, unknown> {
  const args = raw === undefined ? {} : raw;
  if (!object(args)) throw new Error("Arguments must be an object.");
  const { properties, required } = definition.inputSchema;
  for (const key of required) {
    if (!Object.hasOwn(args, key)) throw new Error(`Missing argument: ${key}`);
  }
  for (const [key, value] of Object.entries(args)) {
    if (!Object.hasOwn(properties, key)) throw new Error(`Unknown argument: ${key}`);
    const schema = properties[key];
    const validType = schema.type === "integer" ? typeof value === "number" && Number.isInteger(value) : typeof value === schema.type;
    if (!validType) throw new Error(`Invalid argument type: ${key}`);
    if (schema.enum && !schema.enum.includes(value as string)) throw new Error(`Invalid argument value: ${key}`);
    if (typeof value === "number" && ((schema.minimum !== undefined && value < schema.minimum) || (schema.maximum !== undefined && value > schema.maximum))) {
      throw new Error(`Argument outside range: ${key}`);
    }
    if (typeof value === "string" && schema.maxLength !== undefined && value.length > schema.maxLength) {
      throw new Error(`Argument too long: ${key}`);
    }
  }
  return args;
}

function identifier(value: unknown): string {
  if (typeof value !== "string" || value.trim() !== value || !SAFE_SLUG_RE.test(value)) {
    throw new Error("Invalid identifier.");
  }
  return value;
}

function callTool(name: string, args: Record<string, unknown>): Record<string, unknown> {
  switch (name) {
    case "list_calculators": {
      const matches = listCalculators(args as { category?: string; embeddableOnly?: boolean });
      const search = new Set(searchCalculators((args.query as string | undefined) ?? "").map((entry) => entry.slug));
      const filtered = matches.filter((entry) => search.has(entry.slug));
      const calculators = filtered.slice(0, (args.limit as number | undefined) ?? filtered.length);
      return { calculators, total: filtered.length, returned: calculators.length, liveEmbedCount: LIVE_EMBED_SLUGS.length };
    }
    case "get_calculator": {
      const slug = identifier(args.slug);
      const entry = getCalculator(slug) ?? (isStaticWidgetSlug(slug) ? STATIC_WIDGETS[slug] : undefined);
      if (!entry) throw new Error("Unknown calculator or widget slug.");
      return { ...entry };
    }
    case "list_datasets": {
      const matches = listPublicDatasets(args as { domain?: string; trade?: string });
      const datasets = matches.slice(0, (args.limit as number | undefined) ?? 100);
      return {
        datasets, total: matches.length, returned: datasets.length, license: OPEN_DATA_LICENSE.name,
        snapshotDate: CATALOG_SNAPSHOT_DATE, refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
        rootIndexUrl: OPEN_DATA_ROOT_INDEX_URL, totalHubs: OPEN_DATA_HUBS.length, totalDatasets: PUBLIC_DATASETS.length,
      };
    }
    case "get_dataset": {
      const id = identifier(args.id);
      const entry = getPublicDataset(id) ?? getOpenDataHub(id);
      if (!entry) throw new Error("Unknown dataset or hub identifier.");
      return { ...entry };
    }
    case "build_embed_snippet": {
      const slug = identifier(args.slug);
      const target = getEmbedTarget(slug);
      if (!target || !LIVE_EMBED_SLUGS.some((live) => live === slug)) throw new Error("Unknown or non-embeddable slug.");
      const mode = (args.mode ?? "iframe") as "iframe" | "script";
      const credit = (args.credit ?? "off") as "off" | "on";
      const options: EmbedOptions = { credit, maxWidth: args.maxWidth as number | undefined, view: args.view as EmbedOptions["view"], title: args.title as string | undefined };
      const snippet = mode === "iframe" ? buildIframeSnippet(slug, options) : buildScriptTagSnippet(slug, options);
      return { slug, mode, credit, embedUrl: `${SITE_ORIGIN}${target.embedPath}`, canonicalUrl: `${SITE_ORIGIN}${target.canonicalPath}`, snippet };
    }
    default: throw new Error("Unknown tool.");
  }
}

export function handleJsonRpcMessage(rawMessage: unknown): JsonRpcResponse | null {
  if (!object(rawMessage)) return error(null, -32600, "Invalid Request");
  const rawId = rawMessage.id;
  const validId = rawId === null || typeof rawId === "string" || (typeof rawId === "number" && Number.isFinite(rawId));
  const id = validId ? rawId as JsonRpcId : null;
  if (rawMessage.jsonrpc !== "2.0" || typeof rawMessage.method !== "string") return error(id, -32600, "Invalid Request");
  const { method, params } = rawMessage;
  if (!Object.hasOwn(rawMessage, "id") || method.startsWith("notifications/")) return null;
  if (!validId) return error(null, -32600, "Invalid request id");
  if (params !== undefined && !object(params)) return error(id, -32602, "Invalid params");
  switch (method) {
    case "initialize": return { jsonrpc: "2.0", id, result: { protocolVersion: MCP_PROTOCOL_VERSION, capabilities: { tools: { listChanged: false } }, serverInfo: { name: MCP_SERVER_NAME, version: MCP_SERVER_VERSION } } };
    case "ping": return { jsonrpc: "2.0", id, result: {} };
    case "tools/list": return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
    case "tools/call": {
      if (!object(params) || typeof params.name !== "string" || Object.keys(params).some((key) => !["name", "arguments", "_meta"].includes(key))) return error(id, -32602, "Invalid tool call params");
      const definition = MCP_TOOLS.find((entry) => entry.name === params.name);
      if (!definition) return error(id, -32602, "Unknown tool");
      try {
        const payload = callTool(definition.name, validateArguments(definition, params.arguments));
        return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(payload) }], structuredContent: payload, isError: false } };
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : "Tool call failed.";
        return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: message }], isError: true } };
      }
    }
    default: return error(id, -32601, "Method not found");
  }
}

export function handleJsonRpcLine(line: string): JsonRpcResponse | null {
  if (!line.trim()) return null;
  let message: unknown;
  try { message = JSON.parse(line); }
  catch { return error(null, -32700, "Parse error"); }
  return handleJsonRpcMessage(message);
}

export function startMcpStdioServer(input: NodeJS.ReadableStream = process.stdin, output: NodeJS.WritableStream = process.stdout): void {
  input.setEncoding("utf8");
  const lines = createInterface({ input, crlfDelay: Infinity });
  lines.on("line", (line) => {
    const response = handleJsonRpcLine(line);
    if (response !== null) output.write(JSON.stringify(response) + "\n");
  });
}
