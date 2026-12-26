/**
 * @instabids/home-calculators
 *
 * Keyless pure-utility SDK for embedding 108 live home-improvement calculators
 * & reference widgets via https://instabids.ai/us/embed/w.js and accessing
 * 165 calculator definitions + 38 CC BY 4.0 US open datasets.
 *
 * Zero API keys, zero cookies, zero referral/ad/money code.
 */
import {
  SITE_ORIGIN,
  getEmbedTarget,
  type LiveEmbedSlug,
} from "./catalog.js";

export * from "./catalog.js";
export * from "./datasets.js";

export const EMBED_LOADER_URL = `${SITE_ORIGIN}/us/embed/w.js` as const;

export const IFRAME_SANDBOX =
  "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads" as const;

export type CreditMode = "on" | "off";
export type StaticWidgetView = "table" | "ranking";

export interface EmbedOptions {
  /** Optional 2-letter US state code (e.g. "FL", "TX", "CA") for state building-code presets. */
  readonly state?: string;
  /** Optional static-widget layout ("table" or "ranking"); ignored on calculator widgets. */
  readonly view?: StaticWidgetView;
  /** Maximum container width in pixels, clamped to [320, 1200]. */
  readonly maxWidth?: number;
  /** Set to "off" to omit the optional "Tool by InstaBids" caption below the iframe. */
  readonly credit?: CreditMode;
  /** Optional custom iframe title attribute. */
  readonly title?: string;
}

export interface MountCalculatorOptions extends EmbedOptions {
  /** Exact slug from LIVE_EMBED_SLUGS (101 interactive calculators + 7 state/reference tools). */
  readonly slug: LiveEmbedSlug | string;
}

export interface MountedCalculatorHandle {
  readonly slug: LiveEmbedSlug;
  readonly iframe: HTMLIFrameElement;
  readonly element: HTMLDivElement;
  readonly iframeUrl: string;
  readonly canonicalUrl: string;
  /** Removes the mounted widget DOM and detaches the postMessage height listener. */
  destroy(): void;
}

const US_STATE_2_RE = /^[A-Z]{2}$/;
const MIN_WIDTH = 320;
const MAX_WIDTH = 1200;
const MIN_HEIGHT = 180;
const MAX_HEIGHT = 3200;

export function normalizeStateCode(state?: string): string {
  if (!state) return "";
  const cleaned = state.trim().toUpperCase();
  return US_STATE_2_RE.test(cleaned) ? cleaned : "";
}

export function clampMaxWidth(maxWidth: number | undefined, defaultWidth: number): number {
  if (typeof maxWidth !== "number" || !Number.isFinite(maxWidth)) return defaultWidth;
  return Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, Math.round(maxWidth)));
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Resolve and validate a live embed slug (fail closed on unknown slugs).
 */
export function resolveEmbedTarget(slug: string) {
  const target = getEmbedTarget(slug);
  if (!target) {
    throw new Error(
      `Unknown InstaBids embed slug: ${JSON.stringify(slug)}. Use LIVE_EMBED_SLUGS or listCalculators({ embeddableOnly: true }).`,
    );
  }
  return target;
}

/**
 * Build the exact sandboxed iframe URL served by instabids.ai for a live calculator or reference widget.
 * Strictly zero referral, tracking, or query-param leakage.
 */
export function buildEmbedIframeUrl(
  slug: LiveEmbedSlug | string,
  options: Pick<EmbedOptions, "state" | "view"> = {},
): string {
  const target = resolveEmbedTarget(slug);
  const params = new URLSearchParams();
  const state = normalizeStateCode(options.state);
  if (state) params.set("state", state);
  if (target.kind === "static" && (options.view === "table" || options.view === "ranking")) {
    params.set("view", options.view);
  }
  const qs = params.toString();
  return `${SITE_ORIGIN}${target.embedPath}${qs ? `?${qs}` : ""}`;
}

/**
 * Generate the 1-line `<script async src="https://instabids.ai/us/embed/w.js" ...></script>` HTML snippet.
 */
export function buildScriptTagSnippet(
  slug: LiveEmbedSlug | string,
  options: EmbedOptions = {},
): string {
  const target = resolveEmbedTarget(slug);
  const attrs: string[] = [
    "async",
    `src="${EMBED_LOADER_URL}"`,
    `data-widget="${escapeHtmlAttr(target.slug)}"`,
  ];
  const state = normalizeStateCode(options.state);
  if (state) attrs.push(`data-state="${state}"`);
  if (target.kind === "static" && (options.view === "table" || options.view === "ranking")) {
    attrs.push(`data-view="${options.view}"`);
  }
  if (typeof options.maxWidth === "number" && Number.isFinite(options.maxWidth)) {
    const defaultW = target.kind === "calculator" ? 720 : 640;
    attrs.push(`data-max-width="${clampMaxWidth(options.maxWidth, defaultW)}"`);
  }
  if (options.credit === "off") {
    attrs.push('data-credit="off"');
  }
  return `<script ${attrs.join(" ")}></script>`;
}

/**
 * Generate a standalone sandboxed `<iframe>` HTML snippet with optional brand-only attribution.
 */
export function buildIframeSnippet(
  slug: LiveEmbedSlug | string,
  options: EmbedOptions = {},
): string {
  const target = resolveEmbedTarget(slug);
  const iframeUrl = buildEmbedIframeUrl(target.slug, options);
  const canonicalUrl = `${SITE_ORIGIN}${target.canonicalPath}`;
  const defaultW = target.kind === "calculator" ? 720 : 640;
  const maxWidth = clampMaxWidth(options.maxWidth, defaultW);
  const title = escapeHtmlAttr(options.title?.trim() || target.title);

  const lines = [
    `<iframe src="${escapeHtmlAttr(iframeUrl)}" title="${title}" width="100%" height="${target.defaultHeight}" loading="lazy" sandbox="${IFRAME_SANDBOX}" style="max-width:${maxWidth}px;width:100%;height:${target.defaultHeight}px;min-height:280px;border:1px solid #cbd5e1;border-radius:12px;background:#fff;"></iframe>`,
  ];
  if (options.credit !== "off") {
    lines.push(
      `<p>Tool by <a href="${escapeHtmlAttr(canonicalUrl)}" target="_blank" rel="noopener">InstaBids</a> (CC BY 4.0 data).</p>`,
    );
  }
  return lines.join("\n");
}

/**
 * Mount a sandboxed InstaBids calculator or reference widget into any DOM element
 * with automatic origin-gated height resizing via postMessage.
 */
export function mountCalculator(
  container: HTMLElement,
  options: MountCalculatorOptions,
): MountedCalculatorHandle {
  if (!container || typeof container.appendChild !== "function") {
    throw new Error("mountCalculator requires a valid HTMLElement container.");
  }
  const target = resolveEmbedTarget(options.slug);
  const iframeUrl = buildEmbedIframeUrl(target.slug, options);
  const canonicalUrl = `${SITE_ORIGIN}${target.canonicalPath}`;
  const defaultW = target.kind === "calculator" ? 720 : 640;
  const maxWidth = clampMaxWidth(options.maxWidth, defaultW);
  const doc = container.ownerDocument ?? document;
  const win = doc.defaultView ?? (typeof window !== "undefined" ? window : undefined);

  const wrap = doc.createElement("div");
  wrap.className = "ib-embed-wrap";
  wrap.style.maxWidth = `${maxWidth}px`;
  wrap.style.font = "13px/1.45 system-ui,-apple-system,sans-serif";
  wrap.style.color = "#111";

  const frame = doc.createElement("iframe");
  frame.src = iframeUrl;
  frame.title = options.title?.trim() || target.title;
  frame.loading = "lazy";
  frame.setAttribute("sandbox", IFRAME_SANDBOX);
  frame.style.width = "100%";
  frame.style.height = `${target.defaultHeight}px`;
  frame.style.minHeight = "280px";
  frame.style.border = "1px solid #cbd5e1";
  frame.style.borderRadius = "12px";
  frame.style.background = "#fff";
  wrap.appendChild(frame);

  if (options.credit !== "off") {
    const caption = doc.createElement("p");
    caption.style.margin = "6px 2px 0";
    caption.style.fontSize = "12px";
    caption.style.color = "#52525b";
    caption.appendChild(doc.createTextNode("Tool by "));
    const link = doc.createElement("a");
    link.href = canonicalUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "InstaBids";
    caption.appendChild(link);
    wrap.appendChild(caption);
  }

  container.appendChild(wrap);

  const onMessage = (ev: MessageEvent) => {
    if (ev.source !== frame.contentWindow) return;
    if (ev.origin !== "null" && ev.origin !== SITE_ORIGIN) return;
    if (!ev.data || typeof ev.data !== "object") return;
    const payload = ev.data as Record<string, unknown>;
    const rawHeight = payload.type === "ib-embed-height" ? payload.height : payload[target.heightKey];
    if (typeof rawHeight !== "number" && typeof rawHeight !== "string") return;
    const h = Number(rawHeight);
    if (Number.isFinite(h) && h >= MIN_HEIGHT && h <= MAX_HEIGHT) {
      frame.style.height = `${Math.round(h)}px`;
    }
  };

  if (win && typeof win.addEventListener === "function") {
    win.addEventListener("message", onMessage);
  }

  let destroyed = false;
  return {
    slug: target.slug,
    iframe: frame,
    element: wrap,
    iframeUrl,
    canonicalUrl,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (win && typeof win.removeEventListener === "function") {
        win.removeEventListener("message", onMessage);
      }
      if (wrap.parentNode) {
        wrap.parentNode.removeChild(wrap);
      }
    },
  };
}
