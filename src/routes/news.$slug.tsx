import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Calendar, Share2, Tag, User } from "lucide-react";
import { SiteChrome } from "@/components/site-chrome";
import { AppLink } from "@/components/app-link";
import type { PublicNewsArticle } from "./news.index";
import { SAMPLE_NEWS_ARTICLES } from "@/lib/news-seed";
import campusImg from "@/assets/hero-campus.webp";

export const Route = createFileRoute("/news/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replaceAll("-", " ")} | School News | Unique EdTech` },
    ],
  }),
  component: NewsDetailPage,
});

function renderBody(text: string) {
  return text.split(/\n\n+/).map((block, idx) => {
    const trimmed = block.trim();
    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={idx} className="mt-8 font-display text-2xl font-bold text-slate-900">
          {trimmed.replace(/^##\s+/, "")}
        </h2>
      );
    }
    return (
      <p key={idx} className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg">
        {trimmed}
      </p>
    );
  });
}

function NewsDetailPage() {
  const { slug } = Route.useParams();
  const fallback = useMemo(
    () => SAMPLE_NEWS_ARTICLES.find((a) => a.slug === slug) ?? null,
    [slug],
  );
  const [article, setArticle] = useState<PublicNewsArticle | null>(fallback);
  const [loading, setLoading] = useState(!fallback);
  const [notFoundError, setNotFoundError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(!fallback);
    setNotFoundError(false);
    fetch(`/api/cms/public/news/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setArticle(data);
        } else if (fallback) {
          setArticle(fallback);
        } else {
          setNotFoundError(true);
        }
      })
      .catch(() => {
        if (fallback) setArticle(fallback);
        else setNotFoundError(true);
      })
      .finally(() => setLoading(false));
  }, [slug, fallback]);

  const related = useMemo(() => {
    if (!article) return [];
    return SAMPLE_NEWS_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);
  }, [article]);

  const shareArticle = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: article?.title ?? "School News", url }).catch(() => {});
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(url).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <SiteChrome>
      <section className="section-band pt-28 pb-16 sm:pt-32">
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
            <div className="mt-10 rounded-3xl border border-slate-200 bg-white/80 p-10 text-center shadow-sm backdrop-blur">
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
            <article className="mt-6 space-y-8 rounded-3xl border border-white/85 bg-white/75 p-6 shadow-sm backdrop-blur-md sm:p-10">
              <header className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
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
                    {article.author && (
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" />
                        {article.author}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={shareArticle}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {copied ? "Link Copied" : "Share"}
                  </button>
                </div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  {article.title}
                </h1>
                {article.excerpt && (
                  <p className="text-lg leading-relaxed text-slate-600">{article.excerpt}</p>
                )}
              </header>

              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-sm">
                <img
                  src={article.cover_image || campusImg}
                  alt={article.alt_text || article.title}
                  className="max-h-[520px] w-full object-cover"
                />
              </div>

              <div>{renderBody(article.content)}</div>

              {Array.isArray(article.images) && article.images.length > 0 && (
                <div className="space-y-4 border-t border-slate-200 pt-6">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Additional Photos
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

          {related.length > 0 && (
            <div className="mt-14 space-y-5">
              <h2 className="font-display text-2xl font-bold text-slate-900">Related Articles</h2>
              <div className="grid gap-5 sm:grid-cols-3">
                {related.map((item) => (
                  <AppLink
                    key={item.id}
                    href={`/news/${item.slug}`}
                    className="group overflow-hidden rounded-2xl border border-white/85 bg-white/75 shadow-sm backdrop-blur-md transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <img
                      src={item.cover_image || campusImg}
                      alt={item.alt_text || item.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="p-4">
                      <span className="text-[11px] font-semibold text-indigo-700">
                        {item.category}
                      </span>
                      <h3 className="mt-1 font-display text-sm font-bold text-slate-900 line-clamp-2">
                        {item.title}
                      </h3>
                    </div>
                  </AppLink>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </SiteChrome>
  );
}
