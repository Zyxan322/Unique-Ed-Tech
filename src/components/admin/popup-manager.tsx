import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, Save, Trash2, Upload } from "lucide-react";
import type { PopupSlideItem } from "@/components/it-courses-popup";

type PopupSettings = {
  enabled: boolean;
  frequency: "every-visit" | "session" | "once";
  delayMilliseconds: number;
  items: PopupSlideItem[];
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
    body: JSON.stringify({ dataUrl, altText: file.name, usage: "popup" }),
  });
  if (!res.ok) throw new Error("Image upload failed.");
  const data = (await res.json()) as { url: string };
  return data.url;
}

export function PopupManager() {
  const [settings, setSettings] = useState<PopupSettings>({
    enabled: true,
    frequency: "session",
    delayMilliseconds: 450,
    items: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/settings", { cache: "no-store" });
      if (!res.ok) return;
      const rows = (await res.json()) as Array<{ key: string; value: Record<string, unknown> }>;
      const globalRow = rows.find((r) => r.key === "global_site");
      const val = (globalRow?.value?.["draft"] ?? globalRow?.value?.["published"] ?? {}) as Record<
        string,
        unknown
      >;
      const popup = (val["popup"] ?? {}) as Partial<PopupSettings> & { image?: string; alt?: string; href?: string };
      const items: PopupSlideItem[] = Array.isArray(popup.items)
        ? popup.items
        : popup.image
          ? [
              {
                id: crypto.randomUUID(),
                image: popup.image,
                alt: popup.alt ?? "School Announcement",
                href: popup.href ?? "/news",
                enabled: true,
                sortOrder: 0,
              },
            ]
          : [];
      setSettings({
        enabled: popup.enabled !== false,
        frequency: (popup.frequency as PopupSettings["frequency"]) || "session",
        delayMilliseconds: Number(popup.delayMilliseconds) || 450,
        items,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setMessage("");
    try {
      const urls = await Promise.all(files.map((f) => uploadImageFile(f)));
      const newItems: PopupSlideItem[] = urls.map((url, idx) => ({
        id: crypto.randomUUID(),
        image: url,
        alt: files[idx]?.name.replace(/\.[^.]+$/, "") || "School Announcement",
        href: "/news",
        enabled: true,
        startsAt: null,
        endsAt: null,
        sortOrder: settings.items.length + idx,
      }));
      setSettings((s) => ({ ...s, items: [...s.items, ...newItems] }));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const replaceSlideImage = async (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setSettings((s) => ({
        ...s,
        items: s.items.map((item) => (item.id === id ? { ...item, image: url } : item)),
      }));
    } finally {
      setUploading(false);
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= settings.items.length) return;
    const next = [...settings.items];
    const [moved] = next.splice(index, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    setSettings({
      ...settings,
      items: next.map((item, i) => ({ ...item, sortOrder: i })),
    });
  };

  const save = async () => {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/cms/settings", { cache: "no-store" });
      const rows = (res.ok ? await res.json() : []) as Array<{ key: string; value: Record<string, unknown> }>;
      const globalRow = rows.find((r) => r.key === "global_site");
      const currentGlobal = (globalRow?.value?.["draft"] ?? globalRow?.value?.["published"] ?? {}) as Record<
        string,
        unknown
      >;
      const updatedGlobal = {
        ...currentGlobal,
        popup: {
          ...settings,
          items: settings.items.map((item, i) => ({ ...item, sortOrder: i })),
        },
      };
      const putRes = await fetch("/api/cms/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: "global_site", value: updatedGlobal, publish: true }),
      });
      if (!putRes.ok) throw new Error("Failed to save popup settings.");
      setMessage("Popup settings published successfully.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-sm text-slate-500">Loading popup settings...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Homepage Popup Management</h2>
          <p className="text-sm text-slate-600">
            Upload multiple popup banners, reorder slides, set schedules, and control visibility.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Add Popup Images"}
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
          </label>
          <button
            type="button"
            disabled={saving || uploading}
            onClick={save}
            className="inline-flex items-center gap-2 rounded-xl bg-[#17105F] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#29264A] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Publishing..." : "Save & Publish"}
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3">
        <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
          />
          Enable Homepage Popup
        </label>
        <div>
          <label className="block text-xs font-semibold text-slate-600">Display Frequency</label>
          <select
            value={settings.frequency}
            onChange={(e) =>
              setSettings({ ...settings, frequency: e.target.value as PopupSettings["frequency"] })
            }
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="session">Once per session</option>
            <option value="once">Once per browser</option>
            <option value="every-visit">Every homepage visit</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600">Delay (ms)</label>
          <input
            type="number"
            min={0}
            step={100}
            value={settings.delayMilliseconds}
            onChange={(e) =>
              setSettings({ ...settings, delayMilliseconds: Number(e.target.value) || 0 })
            }
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {settings.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No popup images configured. Click "Add Popup Images" to upload one or more banners.
        </div>
      ) : (
        <div className="space-y-4">
          {settings.items.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-48">
                <img src={item.image} alt={item.alt || ""} className="h-full w-full object-cover" />
                <label className="absolute bottom-2 right-2 cursor-pointer rounded-lg bg-black/70 px-2 py-1 text-[11px] font-semibold text-white">
                  Replace
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => replaceSlideImage(item.id, e)}
                  />
                </label>
              </div>

              <div className="grid flex-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={item.alt ?? ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      items: s.items.map((it) =>
                        it.id === item.id ? { ...it, alt: e.target.value } : it,
                      ),
                    }))
                  }
                  placeholder="Banner description / alt text"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
                <input
                  type="text"
                  value={item.href ?? ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      items: s.items.map((it) =>
                        it.id === item.id ? { ...it, href: e.target.value } : it,
                      ),
                    }))
                  }
                  placeholder="Link URL (e.g. /news or /admissions)"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500">Start Date (optional)</label>
                  <input
                    type="datetime-local"
                    value={item.startsAt ? item.startsAt.slice(0, 16) : ""}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        items: s.items.map((it) =>
                          it.id === item.id ? { ...it, startsAt: e.target.value || null } : it,
                        ),
                      }))
                    }
                    className="mt-0.5 w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500">End Date (optional)</label>
                  <input
                    type="datetime-local"
                    value={item.endsAt ? item.endsAt.slice(0, 16) : ""}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        items: s.items.map((it) =>
                          it.id === item.id ? { ...it, endsAt: e.target.value || null } : it,
                        ),
                      }))
                    }
                    className="mt-0.5 w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={item.enabled !== false}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        items: s.items.map((it) =>
                          it.id === item.id ? { ...it, enabled: e.target.checked } : it,
                        ),
                      }))
                    }
                  />
                  Active
                </label>
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === settings.items.length - 1}
                  className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      items: s.items.filter((it) => it.id !== item.id),
                    }))
                  }
                  className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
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
