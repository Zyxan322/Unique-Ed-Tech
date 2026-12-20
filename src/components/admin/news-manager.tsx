import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { Edit2, Eye, Plus, Star, Trash2, Upload, X } from "lucide-react";
import { NEWS_CATEGORIES } from "@/routes/news.index";

type NewsArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  cover_image: string;
  images: Array<{ url: string; alt?: string }>;
  published_at: string;
  status: "draft" | "published";
  featured: boolean;
  sort_order: number;
};

async function uploadImageFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
  const res = await fetch("/api/cms/media/upload", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ dataUrl, altText: file.name, usage: "news" }),
  });
  if (!res.ok) throw new Error("Image upload failed.");
  const data = (await res.json()) as { url: string };
  return data.url;
}

export function NewsManager() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<NewsArticle> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/news", { cache: "no-store" });
      if (res.ok) setArticles(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const startNew = () => {
    setMessage("");
    setEditing({
      title: "",
      excerpt: "",
      content: "",
      category: "School News",
      cover_image: "",
      images: [],
      published_at: new Date().toISOString().slice(0, 16),
      status: "published",
      featured: false,
      sort_order: 0,
    });
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setEditing({ ...editing, cover_image: url });
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleMultiImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0 || !editing) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(files.map((f) => uploadImageFile(f)));
      const next = [
        ...(editing.images ?? []),
        ...uploaded.map((url) => ({ url, alt: editing.title || "News photo" })),
      ];
      setEditing({ ...editing, images: next });
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!editing?.title?.trim()) {
      setMessage("Title is required.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const isEdit = Boolean(editing.id);
      const res = await fetch(isEdit ? `/api/cms/news/${editing.id}` : "/api/cms/news", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (!res.ok) throw new Error("Failed to save news article.");
      setEditing(null);
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this news article?")) return;
    await fetch(`/api/cms/news/${id}`, { method: "DELETE" });
    await load();
  };

  const togglePublish = async (item: NewsArticle) => {
    const next = item.status === "published" ? "draft" : "published";
    await fetch(`/api/cms/news/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">News Management</h2>
          <p className="text-sm text-slate-600">
            Create, edit, feature, and publish school news, events, and notices.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#17105F] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#29264A]"
        >
          <Plus className="h-4 w-4" />
          Add News Article
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {message}
        </div>
      )}

      {/* News Stats Dashboard */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Articles</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900">{articles.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-emerald-700">Published</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-700">
            {articles.filter((a) => a.status === "published").length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground">Drafts</p>
          <p className="mt-1 font-display text-2xl font-bold text-muted-foreground">
            {articles.filter((a) => a.status === "draft").length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-[#17105F]">Featured</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#17105F]">
            {articles.filter((a) => a.featured).length}
          </p>
        </div>
      </div>

      {editing && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {editing.id ? "Edit News Article" : "New News Article"}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">Title *</label>
              <input
                type="text"
                value={editing.title ?? ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="e.g., Annual Science & Robotics Exhibition 2026"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Category</label>
              <select
                value={editing.category ?? "School News"}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {NEWS_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Publication Date</label>
              <input
                type="datetime-local"
                value={(editing.published_at ?? "").slice(0, 16)}
                onChange={(e) => setEditing({ ...editing, published_at: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">Short Excerpt</label>
              <textarea
                rows={2}
                value={editing.excerpt ?? ""}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="Brief summary shown on news cards..."
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-slate-700">Full Content</label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        content: `${editing.content ?? ""}\n\n## Subheading\n`,
                      })
                    }
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    + Heading
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        content: `${editing.content ?? ""}**bold text**`,
                      })
                    }
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        content: `${editing.content ?? ""}*italic text*`,
                      })
                    }
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] italic text-slate-700 hover:bg-slate-100"
                  >
                    I
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        content: `${editing.content ?? ""}\n- List item\n`,
                      })
                    }
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    + List
                  </button>
                </div>
              </div>
              <textarea
                rows={7}
                value={editing.content ?? ""}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="Full article details (use ## for section headings)..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Cover Image</label>
              <div className="mt-1 flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                  <Upload className="h-4 w-4" />
                  {uploading ? "Uploading..." : "Upload Cover"}
                  <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
                </label>
                {editing.cover_image && (
                  <img src={editing.cover_image} alt="Cover" className="h-12 w-20 rounded-lg object-cover border" />
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Additional Photos</label>
              <label className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <Upload className="h-4 w-4" />
                Upload Multiple Photos
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleMultiImageUpload} />
              </label>
              {Array.isArray(editing.images) && editing.images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {editing.images.map((img, i) => (
                    <div key={`${img.url}-${i}`} className="relative">
                      <img src={img.url} alt="" className="h-12 w-16 rounded-lg object-cover border" />
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            images: (editing.images ?? []).filter((_, idx) => idx !== i),
                          })
                        }
                        className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-rose-600 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-6 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={editing.status === "published"}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.checked ? "published" : "draft" })
                  }
                />
                Published
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(editing.featured)}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                />
                Featured News
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Order:</span>
                <input
                  type="number"
                  value={editing.sort_order ?? 0}
                  onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                  className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || uploading}
              onClick={save}
              className="rounded-xl bg-[#17105F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#29264A] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Article"}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-500">Loading news articles...</div>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No news articles yet. Click "Add News Article" to create your first post.
        </div>
      ) : (
        <div className="grid gap-4">
          {articles.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                {item.cover_image && (
                  <img
                    src={item.cover_image}
                    alt={item.title}
                    className="h-16 w-24 shrink-0 rounded-xl object-cover border"
                  />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {item.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-[#FFF4D6] text-[#17105F]"
                      }`}
                    >
                      {item.status}
                    </span>
                    {item.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4D6] px-2.5 py-0.5 text-xs font-semibold text-[#17105F]">
                        <Star className="h-3 w-3" />
                        Featured
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1 font-display text-base font-bold text-slate-900">{item.title}</h4>
                  <p className="text-xs text-slate-500">
                    {new Date(item.published_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`/news/${item.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  title="Preview"
                >
                  <Eye className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => togglePublish(item)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {item.status === "published" ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  title="Edit"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
