import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Calendar, Search, Sparkles, ArrowRight, Newspaper } from "lucide-react";
import { SiteChrome } from "@/components/site-chrome";
import { AppLink } from "@/components/app-link";
import { SectionReveal } from "@/components/section-reveal";
import campusImg from "@/assets/hero-campus.webp";

export type PublicNewsArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  cover_image: string;
  images: Array<{ url: string; alt?: string }>;
  published_at: string;
  featured: boolean;
};

export const NEWS_CATEGORIES = [
  "All",
  "School News",
  "School Events",
  "Student Achievements",
  "Academic Competitions",
  "Sports Activities",
  "Educational Trips",
  "School Functions",
  "Important Notices",
  "Examination Announcements",
];

export const Route = createFileRoute("/news/")({
  head: () => ({
    meta: [
      { title: "School News & Announcements | Unique EdTech" },
      {
        name: "description",
        content:
          "Stay updated with the latest school news, student achievements, academic competitions, sports activities, and important notices at Unique EdTech.",
      },
    ],
  }),
  component: NewsPage,
});

function formatNewsDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function NewsPage() {
  const [articles, setArticles] = useState<PublicNewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    if (cat) setSelectedCategory(cat);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch("/api/cms/public/news", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setArticles(Array.isArray(data) ? data : []))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((item) => {
      const catMatch = selectedCategory === "All" || item.category === selectedCategory;
      const qMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [articles, selectedCategory, searchQuery]);

  const featuredArticle = useMemo(
    () => filtered.find((a) => a.featured) ?? filtered[0] ?? null,
    [filtered],
  );
  const restArticles = useMemo(
    () => (featuredArticle ? filtered.filter((a) => a.id !== featuredArticle.id) : filtered),
    [filtered, featuredArticle],
  );

  return (
    <SiteChrome>
      <section className="relative overflow-hidden bg-[#171536] pt-28 pb-16 text-white sm:pt-36 sm:pb-20">
        <img
          src={campusImg}
          alt="Unique EdTech Campus"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="container-page relative z-10 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            School News &amp; Updates
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Stories, achievements, and campus announcements.
          </h1>
          <p className="mt-4 text-base text-slate-200 sm:text-lg">
            Explore daily school news, student achievements, academic competitions, sports highlights, educational trips, and official notices from Unique EdTech.
          </p>
        </div>
      </section>

      <section className="section-band">
        <div className="container-page space-y-10">
          {/* Filter & Search Bar */}
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {NEWS_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-[#1a183b] text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news & notices..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#1a183b] focus:bg-white"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200/70" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-12 text-center">
              <Newspaper className="mx-auto h-10 w-10 text-slate-400" />
              <h2 className="mt-3 font-display text-xl font-bold text-slate-900">
                No news articles found
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Try selecting a different category or clearing your search filter.
              </p>
            </div>
          ) : (
            <>
              {/* Featured News */}
              {featuredArticle && (
                <SectionReveal>
                  <article className="group grid overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition hover:shadow-xl lg:grid-cols-12">
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
                      <img
                        src={featuredArticle.cover_image || campusImg}
                        alt={featuredArticle.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#1a183b]/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                        Featured
                      </span>
                    </div>
                    <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
                          <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700">
                            {featuredArticle.category}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatNewsDate(featuredArticle.published_at)}
                          </span>
                        </div>
                        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                          {featuredArticle.title}
                        </h2>
                        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                          {featuredArticle.excerpt || featuredArticle.content}
                        </p>
                      </div>
                      <div className="mt-6">
                        <AppLink
                          href={`/news/${featuredArticle.slug}`}
                          className="inline-flex items-center gap-2 rounded-full bg-[#1a183b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2a275c]"
                        >
                          Read Full Story
                          <ArrowRight className="h-4 w-4" />
                        </AppLink>
                      </div>
                    </div>
                  </article>
                </SectionReveal>
              )}

              {/* Latest News Grid */}
              {restArticles.length > 0 && (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {restArticles.map((article) => (
                    <SectionReveal key={article.id}>
                      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                          <img
                            src={article.cover_image || campusImg}
                            alt={article.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                                {article.category}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatNewsDate(article.published_at)}
                              </span>
                            </div>
                            <h3 className="mt-3 font-display text-lg font-bold text-slate-900 line-clamp-2">
                              {article.title}
                            </h3>
                            <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                              {article.excerpt || article.content}
                            </p>
                          </div>
                          <div className="mt-5 pt-3 border-t border-slate-100">
                            <AppLink
                              href={`/news/${article.slug}`}
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1a183b] hover:underline"
                            >
                              Read More
                              <ArrowRight className="h-3.5 w-3.5" />
                            </AppLink>
                          </div>
                        </div>
                      </article>
                    </SectionReveal>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </SiteChrome>
  );
}
