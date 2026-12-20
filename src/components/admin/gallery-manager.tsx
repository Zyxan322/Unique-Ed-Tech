import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Trash2, Upload } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/routes/gallery";

type GalleryItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  image_url: string;
  alt_text: string;
  status: "published" | "hidden";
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
    body: JSON.stringify({ dataUrl, altText: file.name, usage: "gallery" }),
  });
  if (!res.ok) throw new Error("Image upload failed.");
  const data = (await res.json()) as { url: string };
  return data.url;
}

export function GalleryManager() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [defaultCategory, setDefaultCategory] = useState("School Events");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/gallery", { cache: "no-store" });
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleMultiUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setMessage("");
    try {
      const urls = await Promise.all(files.map((f) => uploadImageFile(f)));
      const payload = urls.map((url, idx) => ({
        title: files[idx]?.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") || "School Photo",
        description: "",
        category: defaultCategory,
        image_url: url,
        alt_text: files[idx]?.name || "School gallery photo",
        status: "published",
        sort_order: items.length + idx,
      }));
      const res = await fetch("/api/cms/gallery", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save gallery items.");
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const updateItem = async (id: string, patch: Partial<GalleryItem>) => {
    await fetch(`/api/cms/gallery/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(patch),
    });
    await load();
  };

  const replaceImage = async (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      await updateItem(id, { image_url: url });
    } finally {
      setUploading(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Remove this photo from the gallery?")) return;
    await fetch(`/api/cms/gallery/${id}`, { method: "DELETE" });
    await load();
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    setItems(next);
    await fetch("/api/cms/gallery/reorder", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ids: next.map((i) => i.id) }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Gallery Management</h2>
          <p className="text-sm text-slate-600">
            Upload multiple photos, assign categories, edit titles, reorder, or hide items.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={defaultCategory}
            onChange={(e) => setDefaultCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            {GALLERY_CATEGORIES.filter((c) => c !== "All").map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#17105F] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#29264A]">
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Upload Multiple Photos"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleMultiUpload}
            />
          </label>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {message}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-500">Loading gallery...</div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No custom gallery uploads yet. Use "Upload Multiple Photos" above to add photos.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                <img src={item.image_url} alt={item.alt_text} className="h-full w-full object-cover" />
                <label className="absolute bottom-2 right-2 cursor-pointer rounded-lg bg-black/70 px-2.5 py-1 text-xs font-semibold text-white hover:bg-black">
                  Replace
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => replaceImage(item.id, e)}
                  />
                </label>
              </div>
              <div className="flex-1 space-y-2 p-4">
                <input
                  type="text"
                  defaultValue={item.title}
                  onBlur={(e) => {
                    if (e.target.value !== item.title) updateItem(item.id, { title: e.target.value });
                  }}
                  placeholder="Photo title"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-semibold"
                />
                <input
                  type="text"
                  defaultValue={item.description}
                  onBlur={(e) => {
                    if (e.target.value !== item.description)
                      updateItem(item.id, { description: e.target.value });
                  }}
                  placeholder="Short description"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <select
                  value={item.category}
                  onChange={(e) => updateItem(item.id, { category: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                >
                  {GALLERY_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === items.length - 1}
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateItem(item.id, {
                        status: item.status === "published" ? "hidden" : "published",
                      })
                    }
                    className={`rounded-lg p-1.5 text-xs ${
                      item.status === "published"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                    title={item.status === "published" ? "Published (click to hide)" : "Hidden (click to publish)"}
                  >
                    {item.status === "published" ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
