import { useRef, useState } from "react";

export type JsonValue =
  null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };
export type MediaOption = { url: string; alt_text?: string };

type Props = {
  label: string;
  value: JsonValue;
  onChange: (value: JsonValue) => void;
  onRemove?: () => void;
  media?: MediaOption[];
  onImageUpload?: ((file: File) => Promise<string>) | undefined;
  depth?: number;
  withVisibility?: boolean;
};

const isImageField = (label: string) => /image|photo|artwork|logo|thumbnail/i.test(label);
const maxImageUploadBytes = 1024 * 1024;
const supportedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];

function emptyLike(value: JsonValue): JsonValue {
  if (Array.isArray(value)) return [];
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, emptyLike(child)]));
  }
  if (typeof value === "boolean") return false;
  if (typeof value === "number") return 0;
  return "";
}

function emptyObjectItem(label: string): JsonValue {
  const key = label.toLowerCase();
  if (key.includes("faq")) return { question: "", answer: "", enabled: true };
  if (key.includes("statistic")) return { value: 0, label: "" };
  if (key.includes("member"))
    return {
      id: "",
      name: "",
      designation: "",
      specialization: "",
      department: "",
      qualification: "",
      experience: "",
      photo: "",
      isPlaceholder: false,
    };
  if (key.includes("dailyactivit"))
    return {
      id: "",
      name: "",
      category: "",
      image: "",
      description: "",
      learningBenefits: "",
      responsibleTeachers: [],
    };
  if (key.includes("academiclevel") || key.includes("technologyprogram"))
    return { title: "", image: "", description: "", href: "", enabled: true };
  if (key.includes("linkgroup")) return { heading: "", links: [] };
  if (key.includes("navigation") || key.includes("nav"))
    return { label: "", href: "", children: [] };
  if (key.includes("link")) return { label: "", href: "" };
  if (key.includes("course"))
    return {
      category: "",
      title: "",
      description: "",
      focus: "",
      image: "",
      href: "",
      enabled: true,
    };
  if (key.includes("image") || key.includes("gallery")) return { label: "", image: "" };
  if (key.includes("card") || key.includes("item"))
    return { title: "", description: "", image: "", href: "", enabled: true };
  return {};
}

export function AdminJsonEditor({
  label,
  value,
  onChange,
  onRemove,
  media = [],
  onImageUpload,
  depth = 0,
  withVisibility = false,
}: Props) {
  const [newKey, setNewKey] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const imageInput = useRef<HTMLInputElement>(null);
  const fieldLabel = label.replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("_", " ");

  if (Array.isArray(value)) {
    return (
      <fieldset className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
        <legend className="px-2 text-sm font-bold text-slate-800">
          {fieldLabel} <span className="font-normal text-slate-400">({value.length})</span>
        </legend>
        <div className="space-y-3">
          {value.map((item, index) => (
            <div
              key={`${label}-${index}`}
              className="rounded-lg border border-slate-200 bg-white p-3"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Item {index + 1}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => {
                      const next = [...value];
                      [next[index - 1], next[index]] = [next[index]!, next[index - 1]!];
                      onChange(next);
                    }}
                    className="rounded px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    aria-label={`Move item ${index + 1} up`}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={index === value.length - 1}
                    onClick={() => {
                      const next = [...value];
                      [next[index + 1], next[index]] = [next[index]!, next[index + 1]!];
                      onChange(next);
                    }}
                    className="rounded px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    aria-label={`Move item ${index + 1} down`}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !window.confirm(
                          "Remove this item? This change is not published until you save or publish.",
                        )
                      )
                        return;
                      onChange(value.filter((_, itemIndex) => itemIndex !== index));
                    }}
                    className="rounded px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <AdminJsonEditor
                label={`${label} item`}
                value={item}
                depth={depth + 1}
                media={media}
                onImageUpload={onImageUpload}
                withVisibility={withVisibility}
                onChange={(updated) =>
                  onChange(value.map((child, itemIndex) => (itemIndex === index ? updated : child)))
                }
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange([...value, value.length ? emptyLike(value[value.length - 1]!) : ""])
            }
            className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm font-bold text-violet-800 hover:bg-violet-50"
          >
            + Add item
          </button>
          <button
            type="button"
            onClick={() => onChange([...value, emptyObjectItem(label)])}
            className="ml-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm font-bold text-violet-800 hover:bg-violet-50"
          >
            + Add structured item
          </button>
        </div>
      </fieldset>
    );
  }

  if (value && typeof value === "object") {
    const showVisibility = withVisibility && (depth === 0 || label.endsWith(" item"));
    const entries = Object.entries(value).filter(([key]) => !showVisibility || key !== "enabled");
    return (
      <fieldset className="min-w-0 space-y-3">
        {depth > 0 && <legend className="sr-only">{fieldLabel}</legend>}
        {showVisibility && (
          <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
            {depth === 0 ? "Section visibility" : "Item visibility"}
            <select
              value={value["enabled"] === false ? "false" : "true"}
              onChange={(event) => onChange({ ...value, enabled: event.target.value === "true" })}
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
            >
              <option value="true">Visible</option>
              <option value="false">Hidden</option>
            </select>
          </label>
        )}
        {entries.map(([key, child]) => (
          <div key={key} className="min-w-0">
            <AdminJsonEditor
              label={key}
              value={child}
              depth={depth + 1}
              media={media}
              onImageUpload={onImageUpload}
              withVisibility={withVisibility}
              onChange={(updated) => onChange({ ...value, [key]: updated })}
              onRemove={() => {
                if (!window.confirm(`Remove "${key}" from this draft?`)) return;
                const next = { ...value };
                delete next[key];
                onChange(next);
              }}
            />
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={newKey}
            onChange={(event) => setNewKey(event.target.value)}
            placeholder="New field name"
            className="h-9 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              const key = newKey.trim();
              if (!key || Object.prototype.hasOwnProperty.call(value, key)) return;
              onChange({ ...value, [key]: "" });
              setNewKey("");
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Add field
          </button>
        </div>
      </fieldset>
    );
  }

  const imageField = isImageField(label);
  const commonClass =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-violet-700 focus:ring-2 focus:ring-violet-100";

  const uploadImage = async (file: File | undefined) => {
    if (!file || !onImageUpload) return;
    if (!supportedImageTypes.includes(file.type)) {
      setImageError("Choose a JPG, PNG, WebP, or SVG image.");
      return;
    }
    if (file.size > maxImageUploadBytes) {
      setImageError("Images must be 1 MB or smaller.");
      return;
    }
    setUploadingImage(true);
    setImageError("");
    try {
      onChange(await onImageUpload(file));
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Could not upload this image.");
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <label className="block min-w-0">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold capitalize text-slate-600">
        {fieldLabel}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded px-2 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
          >
            Remove field
          </button>
        )}
      </span>
      {typeof value === "boolean" ? (
        <select
          value={String(value)}
          onChange={(event) => onChange(event.target.value === "true")}
          className={commonClass}
        >
          <option value="true">Enabled</option>
          <option value="false">Disabled</option>
        </select>
      ) : typeof value === "number" ? (
        <input
          type="number"
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className={commonClass}
        />
      ) : imageField ? (
        <>
          <input
            value={value ?? ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Image URL"
            className={commonClass}
          />
          {media.length > 0 && (
            <select
              value=""
              onChange={(event) => {
                const selected = media.find((item) => item.url === event.target.value);
                if (selected) onChange(selected.url);
              }}
              className={commonClass}
            >
              <option value="">Choose from Media Library</option>
              {media.map((item) => (
                <option key={item.url} value={item.url}>
                  {item.alt_text || item.url}
                </option>
              ))}
            </select>
          )}
          {onImageUpload && (
            <div className="mt-2">
              <input
                ref={imageInput}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                className="hidden"
                disabled={uploadingImage}
                onChange={(event) => {
                  void uploadImage(event.target.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => imageInput.current?.click()}
                className="rounded-lg border border-violet-200 px-3 py-2 text-xs font-bold text-violet-800 hover:bg-violet-50 disabled:opacity-50"
              >
                {uploadingImage ? "Uploading..." : "Replace image (max 1 MB)"}
              </button>
              {imageError && <p role="alert" className="mt-1 text-xs font-semibold text-red-700">{imageError}</p>}
            </div>
          )}
          {value && (
            <img
              src={value}
              alt=""
              className="mt-2 max-h-48 w-auto max-w-full rounded-lg border border-slate-200 object-contain"
            />
          )}
        </>
      ) : typeof value === "string" && (value.length > 100 || value.includes("\n")) ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className={commonClass}
        />
      ) : (
        <input
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
          className={commonClass}
        />
      )}
    </label>
  );
}
