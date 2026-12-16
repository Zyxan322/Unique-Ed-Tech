import { useEffect, useState } from "react";

export type CmsPage = {
  slug: string;
  title: string;
  published: Record<string, unknown>;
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

  return page;
}
