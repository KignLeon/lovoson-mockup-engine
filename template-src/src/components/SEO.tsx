import { useEffect } from "react";
import { getSiteData } from "@/lib/siteData";

interface SEOProps {
  title: string;
  description: string;
  canonicalPath?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMeta(selector: string, attrName: "name" | "property", attrValue: string, content: string) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function SEO({ title, description, canonicalPath, jsonLd }: SEOProps) {
  const jsonLdSerialized = jsonLd ? JSON.stringify(jsonLd) : "";

  // Server-side render pass: hand the page's head data to the Node hydrator so the
  // initial HTML already contains the right title/description/canonical/JSON-LD.
  if (typeof document === "undefined") {
    (globalThis as any).__SEO_COLLECT__ = { title, description, canonicalPath, jsonLd };
  }

  useEffect(() => {
    const data = getSiteData();
    document.title = title;

    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    upsertMeta('meta[property="og:description"]', "property", "og:description", description);
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description);

    if (canonicalPath !== undefined || data.canonicalUrl) {
      const fallbackBase =
        typeof window !== "undefined"
          ? `${window.location.origin}${window.location.pathname}`
          : "";
      const base = String(data.canonicalUrl || fallbackBase).replace(/\/+$/, "");
      const normalizedPath = canonicalPath
        ? canonicalPath.startsWith("/")
          ? canonicalPath
          : `/${canonicalPath}`
        : "";
      const href =
        normalizedPath && normalizedPath !== "/"
          ? `${base}${normalizedPath}`
          : base;

      if (href) {
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
          canonical = document.createElement("link");
          canonical.setAttribute("rel", "canonical");
          document.head.appendChild(canonical);
        }
        canonical.setAttribute("href", href);
        upsertMeta('meta[property="og:url"]', "property", "og:url", href);
        upsertMeta('meta[name="twitter:url"]', "name", "twitter:url", href);
      }
    }
  }, [title, description, canonicalPath]);

  useEffect(() => {
    const scriptId = "route-jsonld";
    const existing = document.getElementById(scriptId);

    if (!jsonLdSerialized) {
      if (existing) existing.remove();
      return;
    }

    let script = existing as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = scriptId;
      document.head.appendChild(script);
    }
    script.textContent = jsonLdSerialized;

    return () => {
      const current = document.getElementById(scriptId);
      if (current) current.remove();
    };
  }, [jsonLdSerialized]);

  return null;
}
