/**
 * SSR-safe React component for embedding any of the 108 live InstaBids
 * home-project calculators and state/reference widgets with zero API keys.
 */
import { createElement, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { SITE_ORIGIN, type LiveEmbedSlug } from "./catalog.js";
import {
  IFRAME_SANDBOX,
  buildEmbedIframeUrl,
  clampMaxWidth,
  resolveEmbedTarget,
  type EmbedOptions,
} from "./index.js";

export interface InstaBidsCalculatorProps extends EmbedOptions {
  /** Exact slug from LIVE_EMBED_SLUGS (101 interactive calculators + 7 state/reference tools). */
  readonly slug: LiveEmbedSlug | string;
  /** Optional CSS class applied to the wrapper div. */
  readonly className?: string;
  /** Optional inline styles merged onto the wrapper div. */
  readonly style?: CSSProperties;
  /** Optional callback fired whenever the iframe reports a resized height. */
  readonly onResize?: (heightPx: number) => void;
}

const MIN_HEIGHT = 180;
const MAX_HEIGHT = 3200;

export function InstaBidsCalculator({
  slug,
  state,
  view,
  maxWidth,
  credit = "on",
  title,
  className,
  style,
  onResize,
}: InstaBidsCalculatorProps) {
  const target = useMemo(() => resolveEmbedTarget(slug), [slug]);
  const iframeUrl = useMemo(() => buildEmbedIframeUrl(target.slug, { state, view }), [target.slug, state, view]);
  const canonicalUrl = `${SITE_ORIGIN}${target.canonicalPath}`;
  const defaultW = target.kind === "calculator" ? 720 : 640;
  const clampedWidth = clampMaxWidth(maxWidth, defaultW);
  const frameTitle = title?.trim() || target.title;

  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const [height, setHeight] = useState<number>(target.defaultHeight);

  useEffect(() => {
    setHeight(target.defaultHeight);
  }, [target.defaultHeight, target.slug]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onMessage = (ev: MessageEvent) => {
      const frame = frameRef.current;
      if (!frame || ev.source !== frame.contentWindow) return;
      if (ev.origin !== "null" && ev.origin !== SITE_ORIGIN) return;
      if (!ev.data || typeof ev.data !== "object") return;
      const payload = ev.data as Record<string, unknown>;
      const rawHeight = payload.type === "ib-embed-height" ? payload.height : payload[target.heightKey];
      if (typeof rawHeight !== "number" && typeof rawHeight !== "string") return;
      const next = Number(rawHeight);
      if (Number.isFinite(next) && next >= MIN_HEIGHT && next <= MAX_HEIGHT) {
        const rounded = Math.round(next);
        setHeight(rounded);
        onResize?.(rounded);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [target.heightKey, onResize]);

  const wrapperClass = className ? `ib-embed-wrap ${className}` : "ib-embed-wrap";
  const wrapperStyle: CSSProperties = {
    maxWidth: `${clampedWidth}px`,
    font: "13px/1.45 system-ui,-apple-system,sans-serif",
    color: "#111",
    ...style,
  };

  const iframeEl = createElement("iframe", {
    ref: frameRef,
    src: iframeUrl,
    title: frameTitle,
    loading: "lazy",
    sandbox: IFRAME_SANDBOX,
    style: {
      width: "100%",
      height: `${height}px`,
      minHeight: "280px",
      border: "1px solid #cbd5e1",
      borderRadius: "12px",
      background: "#fff",
    },
  });

  if (credit === "off") {
    return createElement("div", { className: wrapperClass, style: wrapperStyle }, iframeEl);
  }

  const captionEl = createElement(
    "p",
    {
      style: {
        margin: "6px 2px 0",
        fontSize: "12px",
        color: "#52525b",
      },
    },
    "Tool by ",
    createElement(
      "a",
      {
        href: canonicalUrl,
        target: "_blank",
        rel: "noopener",
      },
      "InstaBids",
    ),
  );

  return createElement("div", { className: wrapperClass, style: wrapperStyle }, iframeEl, captionEl);
}

export default InstaBidsCalculator;
