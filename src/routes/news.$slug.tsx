import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import { SiteChrome } from "@/components/site-chrome";
import { AppLink } from "@/components/app-link";
import type { PublicNewsArticle } from "./news.index";
import campusImg from "@/assets/hero-campus.webp";

export const Route = createFileRoute("/news/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replaceAll("-", " ")} | School News | Unique EdTech` },
    ],
  }),
  component: NewsDetailPage,
});

function NewsDetailPage() {
  const { slug } = Route.useParams();
  const [article, setArticle] = useState<PublicNewsArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFoundError(false);
    fetch(`/api/cms/public/news/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) {
          setNotFoundError(true);
          return null;
        }
        return res.json();
      })
      .then((data) => setArticle(data))
      .catch(() => setNotFoundError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <SiteChrome>
      <section className="section-band pt-28 sm:pt-32">
        <div className="container-page max-w-4xl">
          <AppLink
            href="/news"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-[#1a183b]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All News
          </AppLink>

          {loading ? (
            <div className="mt-8 space-y-4">
              <div className="h-10 w-3/4 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-80 animate-pulse rounded-3xl bg-slate-200" />
            </div>
          ) : notFoundError || !article ? (
            <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <h1 className="font-display text-2xl font-bold text-slate-900">
                News Article Not Found
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                This article may have been unpublished or moved.
              </p>
              <AppLink
                href="/news"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1a183b] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Browse All News
              </AppLink>
            </div>
          ) : (
            <article className="mt-6 space-y-8">
              <header className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-indigo-700">
                    <Tag className="h-3.5 w-3.5" />
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(article.published_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  {article.title}
                </h1>
                {article.excerpt && (
                  <p className="text-lg leading-relaxed text-slate-600">{article.excerpt}</p>
                )}
              </header>

              <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-100 shadow-sm">
                <img
                  src={article.cover_image || campusImg}
                  alt={article.title}
                  className="max-h-[520px] w-full object-cover"
                />
              </div>

              <div className="prose prose-slate max-w-none whitespace-pre-line text-base leading-relaxed text-slate-700 sm:text-lg">
                {article.content}
              </div>

              {Array.isArray(article.images) && article.images.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-slate-200">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Event & Activity Photos
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {article.images.map((img, idx) => (
                      <div
                        key={`${img.url}-${idx}`}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                      >
                        <img
                          src={img.url}
                          alt={img.alt || `${article.title} photo ${idx + 1}`}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )}
        </div>
      </section>
    </SiteChrome>
  );
}
