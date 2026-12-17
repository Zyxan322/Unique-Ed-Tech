import { useEffect, useState } from "react";

export type CmsPage = {
  slug: string;
  title: string;
  published: Record<string, unknown>;
  sectionOrder?: string[];
};

export function useCmsPage(slug: string) {
  const [page, setPage] = useState<CmsPage | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/cms/public/page/${encodeURIComponent(slug)}`, {
      headers: { accept: "application/json" },
      cache: "no-store",
    })
      .then((response) => response.ok ? response.json() : null)
      .then((value: CmsPage | null) => {
        if (active && value) setPage(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const rawSeo = page?.published?.["seo"];
    if (!rawSeo || typeof rawSeo !== "object" || Array.isArray(rawSeo)) return;
    const seo = rawSeo as Record<string, unknown>;
    const title = typeof seo["title"] === "string" ? seo["title"] : "";
    const description = typeof seo["description"] === "string" ? seo["description"] : "";
    if (title) document.title = title;

    const setMeta = (selector: string, key: string, value: unknown, attribute: "name" | "property" = "name") => {
      if (typeof value !== "string" || !value) return;
      let tag = document.head.querySelector<HTMLMetaElement>(selector);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
      }
      tag.content = value;
    };
    setMeta('meta[name="description"]', "description", description);
    setMeta('meta[name="keywords"]', "keywords", seo["keywords"]);
    setMeta('meta[property="og:title"]', "og:title", seo["openGraphTitle"] || title, "property");
    setMeta('meta[property="og:description"]', "og:description", seo["openGraphDescription"] || description, "property");
    setMeta('meta[property="og:image"]', "og:image", seo["openGraphImage"], "property");

    if (typeof seo["canonical"] === "string" && seo["canonical"]) {
      let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = new URL(seo["canonical"], window.location.origin).href;
    }
  }, [page]);

  return page;
}
