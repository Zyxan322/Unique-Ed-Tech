import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode, type ChangeEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  FileText,
  Home,
  Images,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Newspaper,
  PanelTop,
  RotateCcw,
  UserRound,
  Save,
  Send,
  Settings,
  Upload,
} from "lucide-react";
import logo from "@/assets/UIES-Logo.png.webp";
import { AdminJsonEditor, type JsonValue, type MediaOption } from "@/components/admin-json-editor";
import { NewsManager } from "@/components/admin/news-manager";
import { GalleryManager } from "@/components/admin/gallery-manager";
import { PopupManager } from "@/components/admin/popup-manager";

type AdminUser = { id: string; email: string; name: string; role: string };
type CmsSection = { id: string; key: string; label: string; type: string; draft: JsonValue; published: JsonValue };
type CmsPage = { id: string; slug: string; title: string; status: string; updated_at: string; sections: CmsSection[] };
type Enquiry = { id: string; form_type: "contact" | "admission"; payload: Record<string, string>; status: "new" | "reviewed" | "closed"; created_at: string; updated_at: string };
type Announcement = { id: string; title: string; body: string; status: "draft" | "published"; starts_at: string | null; ends_at: string | null; created_at: string; updated_at: string };
const supportedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
const maxImageUploadBytes = 1024 * 1024;

async function responseMessage(response: Response, fallback: string) {
  try {
    const body = await response.json() as { error?: unknown };
    return typeof body.error === "string" ? body.error : fallback;
  } catch {
    return fallback;
  }
}

function readImageDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

export const Route = createFileRoute("/admin/$")({
  component: AdminApp,
});

function AdminApp() {
  const navigate = useNavigate();
  const path = Route.useParams()._splat ?? "";
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [view, setView] = useState(path.includes("homepage") ? "homepage" : path.includes("pages") ? "pages" : path.includes("media") ? "media" : path.includes("account") ? "account" : path.includes("settings") ? "settings" : path.includes("announcements") ? "announcements" : path.includes("enquiries") ? "enquiries" : "dashboard");

  useEffect(() => {
    fetch("/api/cms/auth/me", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => setUser(value?.user ?? null))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!checking && !user && path !== "login") navigate({ to: "/admin/login" });
  }, [checking, user, path, navigate]);

  if (checking) return <div className="grid min-h-screen place-items-center bg-[#F8F7F2] text-[#777386]">Loading secure admin...</div>;
  if (!user) return <Login onLogin={setUser} />;

  const logout = async () => {
    await fetch("/api/cms/auth/logout", { method: "POST" });
    setUser(null);
  };

  return (
    <div className="admin-shell min-h-screen bg-[#F8F7F2] text-[#17105F]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-white/10 bg-[linear-gradient(180deg,#17105F_0%,#29264A_100%)] text-slate-100 shadow-2xl shadow-slate-950/10 md:flex">
        <div className="border-b border-white/10 px-5 pb-5 pt-6">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Unique EdTech" width={48} height={48} className="h-12 w-12 rounded-2xl border border-[#FFB900]/40 bg-white object-contain p-1.5 shadow-lg shadow-black/20" />
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold tracking-tight text-white">Unique CMS</p>
              <p className="mt-0.5 text-xs text-slate-400">School management</p>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-[.15em] text-slate-400">Workspace</span>
            <span className="rounded-full bg-[#FFB900]/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#FFB900]">Admin</span>
          </div>
        </div>
        <nav aria-label="Admin sections" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Overview</p>
            <NavButton active={view === "dashboard"} icon={<LayoutDashboard />} label="Dashboard" onClick={() => setView("dashboard")} />
          </div>
          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Website content</p>
            <div className="space-y-1">
              <NavButton active={view === "homepage"} icon={<Home />} label="Homepage" onClick={() => setView("homepage")} />
              <NavButton active={view === "news"} icon={<Newspaper />} label="School News" onClick={() => setView("news")} />
              <NavButton active={view === "gallery"} icon={<Images />} label="Gallery" onClick={() => setView("gallery")} />
              <NavButton active={view === "popup"} icon={<PanelTop />} label="Homepage Popup" onClick={() => setView("popup")} />
              <NavButton active={view === "pages"} icon={<FileText />} label="Manage Pages" onClick={() => setView("pages")} />
              <NavButton active={view === "media"} icon={<ImageIcon />} label="Media Library" onClick={() => setView("media")} />
            </div>
          </div>
          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Communications</p>
            <div className="space-y-1">
              <NavButton active={view === "announcements"} icon={<Megaphone />} label="Announcements" onClick={() => setView("announcements")} />
              <NavButton active={view === "enquiries"} icon={<Inbox />} label="Forms & Enquiries" onClick={() => setView("enquiries")} />
            </div>
          </div>
          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Configuration</p>
            <NavButton active={view === "settings"} icon={<Settings />} label="Website Settings" onClick={() => setView("settings")} />
            <div className="mt-1">
              <NavButton active={view === "account"} icon={<UserRound />} label="Admin Account" onClick={() => setView("account")} />
            </div>
          </div>
        </nav>
        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFB900]/15 text-sm font-bold text-[#FFB900]">
              {user.name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-300 transition-colors hover:bg-rose-400/10 hover:text-rose-200"><LogOut className="size-4" /> Sign out</button>
        </div>
      </aside>
      <main className="md:ml-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#FFB900]/25 bg-white/90 px-5 shadow-sm shadow-[#17105F]/[0.04] backdrop-blur-md md:px-8">
          <div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Content management</p><h1 className="text-xl font-bold">{view === "dashboard" ? "Dashboard" : view === "homepage" ? "Homepage Sections" : view === "pages" ? "Manage Pages" : view === "media" ? "Media Library" : view === "announcements" ? "Announcements" : view === "enquiries" ? "Forms & Enquiries" : view === "account" ? "Admin Account" : "Website Settings"}</h1></div>
          <div className="flex items-center gap-2">
            <select aria-label="Admin section" value={view} onChange={(event) => setView(event.target.value)} className="h-10 max-w-36 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold md:hidden">
              <option value="dashboard">Dashboard</option>
              <option value="homepage">Homepage</option>
              <option value="pages">Manage pages</option>
              <option value="media">Media library</option>
              <option value="account">Admin account</option>
              <option value="announcements">Announcements</option>
              <option value="enquiries">Enquiries</option>
              <option value="settings">Settings</option>
            </select>
            <div className="hidden text-right md:block"><p className="text-sm font-semibold">{user.name}</p><p className="text-xs text-slate-500">{user.email}</p></div>
            <button type="button" onClick={logout} className="rounded-lg px-2 py-2 text-xs font-bold text-red-700 md:hidden">Logout</button>
          </div>
        </header>
        <div className="p-4 md:p-8">
          {view === "dashboard" && <Dashboard />}
          {view === "homepage" && <HomepageEditor />}
          {view === "pages" && <PagesEditor />}
          {view === "media" && <MediaLibrary />}
          {view === "news" && <NewsManager />}
          {view === "gallery" && <GalleryManager />}
          {view === "popup" && <PopupManager />}
          {view === "announcements" && <AnnouncementsPanel />}
          {view === "enquiries" && <EnquiriesPanel />}
          {view === "settings" && <SettingsPanel />}
          {view === "account" && <AdminAccountPanel user={user} onUpdate={setUser} />}
        </div>
      </main>
    </div>
  );
}

function AdminAccountPanel({ user, onUpdate }: { user: AdminUser; onUpdate: (user: AdminUser) => void }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setMessage("");
    setError("");
    if (newPassword && newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/cms/auth/credentials", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, currentPassword, newPassword }),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not update admin account."));
      const result = await response.json() as { user: AdminUser };
      onUpdate(result.user);
      setName(result.user.name);
      setEmail(result.user.email);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Admin account updated. Other active sessions have been signed out.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update admin account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <section className="rounded-2xl border border-[#FFB900]/40 bg-[#FFF4D6] p-5">
        <h2 className="font-bold text-[#17105F]">Single administrator account</h2>
        <p className="mt-1 text-sm leading-6 text-[#29264A]">Only the primary admin account can sign in. Update its login email or password here; other active sessions will be revoked.</p>
      </section>
      <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div>
          <h2 className="text-lg font-bold">Profile and login credentials</h2>
          <p className="mt-1 text-sm text-slate-500">Enter your current password to confirm any account change.</p>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Admin name
            <input autoComplete="name" required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 font-normal outline-none focus:border-[#FFB900] focus:ring-2 focus:ring-[#FFB900]/20" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Login email
            <input autoComplete="username" required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 font-normal outline-none focus:border-[#FFB900] focus:ring-2 focus:ring-[#FFB900]/20" />
          </label>
          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
            Current password
            <input autoComplete="current-password" required type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 font-normal outline-none focus:border-[#FFB900] focus:ring-2 focus:ring-[#FFB900]/20" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            New password <span className="font-normal text-slate-400">(optional)</span>
            <input autoComplete="new-password" minLength={12} type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 font-normal outline-none focus:border-[#FFB900] focus:ring-2 focus:ring-[#FFB900]/20" />
            <span className="mt-1 block text-xs font-normal text-slate-500">Leave blank to keep your current password. New passwords need at least 12 characters.</span>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Confirm new password
            <input autoComplete="new-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 font-normal outline-none focus:border-[#FFB900] focus:ring-2 focus:ring-[#FFB900]/20" />
          </label>
        </div>
        {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700">{error}</p>}
        {message && <p role="status" className="mt-5 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800">{message}</p>}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <button disabled={busy} className="rounded-lg bg-[#17105F] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#29264A] disabled:opacity-60">{busy ? "Updating account..." : "Update admin account"}</button>
        </div>
      </form>
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: { active: boolean; icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition-all duration-200 ${
        active
          ? "border-[#FFB900]/20 bg-[linear-gradient(110deg,rgba(255,185,0,.24),rgba(255,185,0,.10))] text-white shadow-lg shadow-black/10"
          : "border-transparent text-slate-400 hover:border-white/[0.06] hover:bg-white/[0.06] hover:text-slate-100"
      }`}
    >
      <span className={`grid size-8 shrink-0 place-items-center rounded-lg transition-colors [&>svg]:size-[18px] ${active ? "bg-[#FFB900]/15 text-[#FFB900]" : "bg-white/[0.04] text-slate-500 group-hover:text-slate-200"}`}>{icon}</span>
      <span className="flex-1">{label}</span>
      {active && <span className="size-1.5 rounded-full bg-[#FFB900] shadow-[0_0_10px_rgba(255,185,0,.8)]" />}
    </button>
  );
}

function Login({ onLogin }: { onLogin: (user: AdminUser) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [setup, setSetup] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/cms/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
    if (!response.ok) setError((await response.json()).error || "Login failed");
    else {
      const me = await fetch("/api/cms/auth/me").then((r) => r.json());
      onLogin(me.user);
    }
    setBusy(false);
  };

  const firstAdminSetup = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/cms/setup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password, name, token: setupToken }),
    });
    if (!response.ok) setError((await response.json()).error || "Setup failed");
    else {
      const me = await fetch("/api/cms/auth/me").then((r) => r.json());
      onLogin(me.user);
    }
    setBusy(false);
  };

  return (
    <div className="admin-shell grid min-h-screen place-items-center bg-[linear-gradient(135deg,#F8F7F2,#FFF4D6)] px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <img src={logo} alt="Unique EdTech" width={64} height={64} className="mx-auto h-16 w-16 rounded-2xl border border-[#FFB900]/35 object-contain p-1" />
        <h1 className="mt-5 text-center text-2xl font-bold">Admin login</h1>
        <p className="mt-2 text-center text-sm text-slate-500">Unique School System CMS</p>
        <form onSubmit={setup ? firstAdminSetup : login} className="mt-8 space-y-5">
          {setup && <><Field label="Administrator name" value={name} onChange={setName} /><Field label="Setup token" value={setupToken} onChange={setSetupToken} /></>}
          <Field label="Email" type="email" value={email} onChange={setEmail} />
          <Field label="Password" type="password" value={password} onChange={setPassword} />
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="w-full rounded-lg bg-[#17105F] px-4 py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? "Please wait..." : setup ? "Create first administrator" : "Sign in"}</button>
        </form>
        <button type="button" onClick={() => { setSetup((value) => !value); setError(""); }} className="mt-5 w-full text-center text-sm font-semibold text-[#17105F]">{setup ? "Back to login" : "First-time secure setup"}</button>
      </div>
    </div>
  );
}

function Field({ label, type = "text", value, onChange }: { label: string; type?: string; value: string; onChange: (value: string) => void }) {
  return <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span><input required type={type} value={value} onChange={(event) => onChange(event.target.value)} className="h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-[#FFB900] focus:ring-2 focus:ring-[#FFB900]/20" /></label>;
}

function HomepageEditor() {
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [selectedKey, setSelectedKey] = useState("hero");
  const [draft, setDraft] = useState<JsonValue>({});
  const [media, setMedia] = useState<MediaOption[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const section = sections.find((item) => item.key === selectedKey) ?? null;

  const load = async () => {
    const [pagesResponse, mediaResponse] = await Promise.all([
      fetch("/api/cms/pages"),
      fetch("/api/cms/media"),
    ]);
    if (!pagesResponse.ok) throw new Error(await responseMessage(pagesResponse, "Could not load website pages."));
    const pages = await pagesResponse.json() as CmsPage[];
    const home = pages.find((page) => page.slug === "home");
    setSections(home?.sections ?? []);
    setSelectedKey((current) => home?.sections.some((item) => item.key === current) ? current : home?.sections[0]?.key ?? "");
    if (mediaResponse.ok) setMedia(await mediaResponse.json() as MediaOption[]);
  };

  useEffect(() => {
    load().catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not load homepage content."));
  }, []);

  useEffect(() => {
    if (!section) return;
    const initial = section.draft && typeof section.draft === "object" && !Array.isArray(section.draft) && Object.keys(section.draft).length
      ? section.draft
      : section.published;
    setDraft(initial);
  }, [section]);

  const seed = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/cms/pages/seed", { method: "POST" });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not initialize website content."));
      await load();
      setMessage("Existing website content is ready to edit.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not initialize website content.");
    } finally {
      setBusy(false);
    }
  };

  const save = async (publish: boolean) => {
    if (!section) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/cms/sections/${section.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ draft, publish }),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not save homepage content."));
      await load();
      setMessage(publish ? "Homepage changes published." : "Draft saved. It is not public until published.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save homepage content.");
    } finally {
      setBusy(false);
    }
  };

  if (!sections.length) return (
    <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">Load the existing website content</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">This creates editable records from the current site without replacing content that is already saved.</p>
      <button disabled={busy} onClick={seed} className="mt-5 rounded-lg bg-[#17105F] px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? "Loading..." : "Load existing content"}</button>
      {message && <p role="status" className="mt-4 text-sm font-semibold text-red-700">{message}</p>}
    </section>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex items-center justify-between gap-2 px-2 py-2"><h2 className="font-bold">Homepage sections</h2><div className="flex gap-2"><button type="button" disabled={busy} onClick={seed} className="text-xs font-bold text-[#17105F] disabled:opacity-50">Sync content</button><a href="/" target="_blank" rel="noreferrer" className="text-xs font-bold text-[#17105F]">Preview</a></div></div>
        <div className="max-h-[70vh] space-y-1 overflow-y-auto">
          {sections.map((item) => <button key={item.id} onClick={() => setSelectedKey(item.key)} className={`w-full rounded-lg px-3 py-2.5 text-left text-sm ${selectedKey === item.key ? "bg-[#FFF4D6] font-bold text-[#17105F]" : "text-slate-600 hover:bg-slate-50"}`}>{item.label}</button>)}
        </div>
      </aside>
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {section && <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Home</p><h2 className="mt-1 text-lg font-bold text-slate-900">{section.label}</h2></div>
            <a href="/" target="_blank" rel="noreferrer" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">Open live homepage</a>
          </div>
          <div className="mt-5 space-y-4"><AdminJsonEditor label={section.label} value={draft} onChange={setDraft} media={media} withVisibility /></div>
          <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
            <button disabled={busy} onClick={() => save(false)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-bold disabled:opacity-60"><Save className="size-4" /> Save draft</button>
            <button disabled={busy} onClick={() => save(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#17105F] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"><Send className="size-4" /> Publish</button>
          </div>
        </>}
        {message && <p role="status" className={`mt-4 text-sm font-semibold ${message.includes("Could not") ? "text-red-700" : "text-emerald-700"}`}>{message}</p>}
      </section>
    </div>
  );
}

function Dashboard() {
  const [data, setData] = useState<{ counts: Record<string, number>; activity: Array<{ action: string; created_at: string }> } | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => {
    const response = await fetch("/api/cms/dashboard");
    if (!response.ok) throw new Error(await responseMessage(response, "Could not load dashboard."));
    setData(await response.json());
  };
  useEffect(() => {
    load().catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not load dashboard."));
  }, []);
  const cards = data ? [
    ["Website pages", data.counts["pages"]],
    ["Editable sections", data.counts["sections"]],
    ["Media assets", data.counts["media"]],
    ["Announcements", data.counts["announcements"]],
    ["Cards & content items", data.counts["cards"]],
    ["Courses", data.counts["courses"]],
    ["Enquiries", data.counts["enquiries"]],
  ] : [];
  const seed = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/cms/pages/seed", { method: "POST" });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not load existing content."));
      const result = await response.json() as { pages?: number };
      await load();
      setMessage(`Current website content loaded (${result.pages ?? 0} pages).`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load existing content.");
    } finally {
      setBusy(false);
    }
  };
  const pagesLoaded = data?.counts["pages"] ?? 0;
  const expectedPages = data?.counts["expectedPages"] ?? pagesLoaded;
  const contentSectionsLoaded = data?.counts["standardContentSections"] ?? 0;
  const expectedContentSections = data?.counts["expectedStandardContentSections"] ?? contentSectionsLoaded;
  const needsContentSync = pagesLoaded < expectedPages || contentSectionsLoaded < expectedContentSections;
  return (
    <div className="space-y-6">
      {message && <p role="status" className={`rounded-lg px-4 py-3 text-sm font-semibold ${message.startsWith("Could not") ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>{message}</p>}
      {data && needsContentSync && <section className="rounded-xl border border-[#FFB900]/40 bg-[#FFF4D6] p-6">
        <h2 className="text-lg font-bold text-[#17105F]">Sync editable website content</h2>
        <p className="mt-2 text-sm leading-6 text-[#29264A]">The CMS currently has {pagesLoaded} of {expectedPages} pages and {contentSectionsLoaded} of {expectedContentSections} editable standard content sections. Sync adds missing page/content fields while preserving saved content.</p>
        <button disabled={busy} onClick={seed} className="mt-4 rounded-lg bg-[#17105F] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{busy ? "Loading..." : "Load existing website content"}</button>
      </section>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => <div key={String(label)} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-3 text-3xl font-bold text-[#17105F]">{typeof value === "number" ? value : "—"}</p></div>)}
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold">Recent admin activity</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {(data?.activity ?? []).map((item, index) => <div key={`${item.action}-${index}`} className="flex justify-between gap-4 py-3 text-sm"><span>{item.action}</span><span className="text-slate-400">{new Date(item.created_at).toLocaleString()}</span></div>)}
          {!data?.activity?.length && <p className="py-5 text-sm text-slate-500">No activity recorded yet.</p>}
        </div>
      </section>
    </div>
  );
}

function PagesEditor() {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [selectedSectionKey, setSelectedSectionKey] = useState("");
  const [draft, setDraft] = useState<JsonValue>({});
  const [media, setMedia] = useState<MediaOption[]>([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const selected = pages.find((page) => page.slug === selectedSlug) ?? null;
  const section = selected?.sections.find((item) => item.key === selectedSectionKey) ?? null;

  const load = async () => {
    const [pagesResponse, mediaResponse] = await Promise.all([
      fetch("/api/cms/pages"),
      fetch("/api/cms/media"),
    ]);
    if (!pagesResponse.ok) throw new Error(await responseMessage(pagesResponse, "Could not load pages."));
    const value = await pagesResponse.json() as CmsPage[];
    setPages(value);
    setSelectedSlug((current) => value.some((page) => page.slug === current) ? current : value[0]?.slug ?? "");
    if (mediaResponse.ok) setMedia(await mediaResponse.json() as MediaOption[]);
  };

  useEffect(() => {
    load().catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not load pages."));
  }, []);

  useEffect(() => {
    if (!section) return;
    const hasDraft = section.draft !== null && typeof section.draft === "object"
      ? Object.keys(section.draft).length > 0
      : section.draft !== null && section.draft !== "";
    setDraft(hasDraft ? section.draft : section.published);
  }, [section]);

  const save = async (publish: boolean) => {
    if (!section) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/cms/sections/${section.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ draft, publish }),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not save this section."));
      await load();
      setMessage(publish ? "Changes published." : "Draft saved. Publish it when ready.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this section.");
    } finally {
      setBusy(false);
    }
  };

  const uploadPageImage = async (file: File) => {
    if (!supportedImageTypes.includes(file.type)) throw new Error("Choose a JPG, PNG, WebP, or SVG image.");
    if (file.size > maxImageUploadBytes) throw new Error("Images must be 1 MB or smaller.");
    const dataUrl = await readImageDataUrl(file);
    const response = await fetch("/api/cms/media/upload", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ dataUrl, altText: file.name }),
    });
    if (!response.ok) throw new Error(await responseMessage(response, "Could not upload this image."));
    const uploaded = await response.json() as MediaOption;
    setMedia((current) => [uploaded, ...current.filter((item) => item.url !== uploaded.url)]);
    return uploaded.url;
  };

  const restoreDefaults = async () => {
    if (!section) return;
    if (!window.confirm(`Restore the default content for "${section.label}"? Its saved draft will be replaced, but live content will stay unchanged until you publish.`)) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/cms/sections/${section.id}/reset`, { method: "POST" });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not restore the default content."));
      const result = await response.json() as { draft: JsonValue };
      setDraft(result.draft);
      await load();
      setMessage("Default draft restored. Publish it to update the live website.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not restore the default content.");
    } finally {
      setBusy(false);
    }
  };

  const reorderSections = async (index: number, direction: -1 | 1) => {
    if (!selected) return;
    const sections = [...selected.sections];
    const destination = index + direction;
    if (destination < 0 || destination >= sections.length) return;
    [sections[index], sections[destination]] = [sections[destination]!, sections[index]!];
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/cms/sections/reorder", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pageId: selected.id, sectionIds: sections.map((item) => item.id) }),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not reorder sections."));
      await load();
      setMessage("Section order updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not reorder sections.");
    } finally {
      setBusy(false);
    }
  };

  const seed = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/cms/pages/seed", { method: "POST" });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not load website content."));
      const result = await response.json() as { pages?: number };
      await load();
      setMessage(`Existing site content is ready. ${result.pages ?? pages.length} pages loaded.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load website content.");
    } finally {
      setBusy(false);
    }
  };

  const visiblePages = pages.filter((page) => `${page.title} ${page.slug}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      {message && <p role="status" className={`rounded-lg px-4 py-3 text-sm font-semibold ${message.startsWith("Could not") ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>{message}</p>}
      <div className="grid gap-5 xl:grid-cols-[260px_220px_minmax(0,1fr)]">
      <aside className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2 px-2"><h2 className="font-bold">Website pages ({pages.length})</h2><button disabled={busy} onClick={seed} className="text-xs font-bold text-[#17105F] disabled:opacity-50">{busy ? "Loading..." : "Load site content"}</button></div>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search pages..." className="mb-3 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        <div className="max-h-[70vh] space-y-1 overflow-y-auto">
          {visiblePages.map((page) => <button key={page.id} onClick={() => { setSelectedSlug(page.slug); setSelectedSectionKey(page.sections[0]?.key ?? ""); }} className={`w-full rounded-lg px-3 py-2 text-left ${selected?.slug === page.slug ? "bg-[#FFF4D6] text-[#17105F]" : "text-slate-700 hover:bg-slate-50"}`}><span className="block text-sm font-semibold">{page.title}</span><span className="mt-0.5 block truncate text-[11px] text-slate-400">/{page.slug}</span></button>)}
          {!pages.length && <p className="p-3 text-sm text-slate-500">No pages loaded yet. Choose “Load site content”.</p>}
          {pages.length > 0 && !visiblePages.length && <p className="p-3 text-sm text-slate-500">No matching pages.</p>}
        </div>
      </aside>
      <aside className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <h2 className="mb-3 px-2 font-bold">Sections</h2>
        <div className="max-h-[70vh] space-y-1 overflow-y-auto">
          {(selected?.sections ?? []).map((item, index) => <div key={item.id} className={`flex items-center rounded-lg ${section?.id === item.id ? "bg-[#FFF4D6]" : "hover:bg-slate-50"}`}>
            <button onClick={() => setSelectedSectionKey(item.key)} className={`min-w-0 flex-1 px-3 py-2 text-left text-sm ${section?.id === item.id ? "font-bold text-[#17105F]" : "text-slate-700"}`}>{item.label}</button>
            <div className="flex pr-1">
              <button type="button" disabled={busy || index === 0} onClick={() => void reorderSections(index, -1)} aria-label={`Move ${item.label} up`} className="rounded p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
              <button type="button" disabled={busy || index === (selected?.sections.length ?? 0) - 1} onClick={() => void reorderSections(index, 1)} aria-label={`Move ${item.label} down`} className="rounded p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
            </div>
          </div>)}
        </div>
      </aside>
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {section ? <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">{selected?.title} · /{selected?.slug}</p><h2 className="mt-1 text-lg font-bold">{section.label}</h2></div>
            <a href={selected?.slug === "home" ? "/" : `/${selected?.slug}`} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">Preview page</a>
          </div>
          <p className="mt-3 text-sm text-slate-500">Edit the visible fields below. Image URLs show a preview; items can be added, removed and reordered. Drafts stay private until published.</p>
          <div className="mt-5 space-y-4"><AdminJsonEditor label={section.label} value={draft} onChange={setDraft} media={media} onImageUpload={uploadPageImage} withVisibility /></div>
          <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
            <button disabled={busy} onClick={() => save(false)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-bold disabled:opacity-60"><Save className="size-4" /> Save draft</button>
            <button disabled={busy} onClick={restoreDefaults} className="inline-flex items-center gap-2 rounded-lg border border-[#FFB900] px-4 py-2.5 text-sm font-bold text-[#17105F] hover:bg-[#FFF4D6] disabled:opacity-60"><RotateCcw className="size-4" /> Restore defaults</button>
            <button disabled={busy} onClick={() => save(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#17105F] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"><Send className="size-4" /> Publish</button>
          </div>
        </> : <div className="grid min-h-72 place-items-center text-sm text-slate-500">Select a page and section to edit.</div>}
      </section>
      </div>
    </div>
  );
}

function AnnouncementsPanel() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/cms/announcements");
    if (!response.ok) throw new Error(await responseMessage(response, "Could not load announcements."));
    setItems(await response.json() as Announcement[]);
  }, []);

  useEffect(() => {
    load().catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not load announcements."));
  }, [load]);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setBody("");
    setStatus("draft");
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(editingId ? `/api/cms/announcements/${editingId}` : "/api/cms/announcements", {
        method: editingId ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, body, status }),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not save the announcement."));
      await load();
      reset();
      setMessage(editingId ? "Announcement updated." : "Announcement created.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save the announcement.");
    } finally {
      setBusy(false);
    }
  };

  const edit = (item: Announcement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setBody(item.body);
    setStatus(item.status);
  };

  const remove = async (item: Announcement) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/cms/announcements/${item.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not delete the announcement."));
      await load();
      if (editingId === item.id) reset();
      setMessage("Announcement deleted.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete the announcement.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
      <form onSubmit={save} className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold">{editingId ? "Edit announcement" : "New announcement"}</h2>
        <label className="mt-4 block text-sm font-semibold text-slate-700">
          Title
          <input required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" />
        </label>
        <label className="mt-4 block text-sm font-semibold text-slate-700">
          Message
          <textarea maxLength={5000} rows={5} value={body} onChange={(event) => setBody(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
        </label>
        <label className="mt-4 block text-sm font-semibold text-slate-700">
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value as "draft" | "published")} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 font-normal">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <div className="mt-5 flex gap-2">
          <button disabled={busy} className="flex-1 rounded-lg bg-[#17105F] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{busy ? "Saving..." : editingId ? "Update" : "Create"}</button>
          {editingId && <button type="button" onClick={reset} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-bold">Cancel</button>}
        </div>
      </form>
      <div className="space-y-4">
        {message && <p role="status" className={`rounded-lg px-4 py-3 text-sm font-semibold ${message.toLowerCase().includes("could not") ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>{message}</p>}
        {items.map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-bold">{item.title}</h2>
                  <span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${item.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{item.status}</span>
                </div>
                {item.body && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{item.body}</p>}
                <p className="mt-3 text-xs text-slate-400">Updated {new Date(item.updated_at).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <button disabled={busy} onClick={() => edit(item)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50">Edit</button>
                <button disabled={busy} onClick={() => void remove(item)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50">Delete</button>
              </div>
            </div>
          </article>
        ))}
        {!items.length && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No announcements have been created.</p>}
      </div>
    </section>
  );
}

function EnquiriesPanel() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const response = await fetch("/api/cms/enquiries");
    if (!response.ok) throw new Error(await responseMessage(response, "Could not load enquiries."));
    setItems(await response.json() as Enquiry[]);
  }, []);
  useEffect(() => {
    load().catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not load enquiries."));
  }, [load]);
  const updateStatus = async (item: Enquiry, status: Enquiry["status"]) => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/cms/enquiries/${item.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not update enquiry status."));
      await load();
      setMessage("Enquiry status updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update enquiry status.");
    } finally {
      setBusy(false);
    }
  };
  const visible = items.filter((item) =>
    (statusFilter === "all" || item.status === statusFilter) &&
    `${item.form_type} ${Object.values(item.payload).join(" ")}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <section className="space-y-5">
      {message && <p role="status" className={`rounded-lg px-4 py-3 text-sm font-semibold ${message.startsWith("Could not") ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>{message}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">Recent form submissions are visible only to signed-in administrators. Showing up to 200 most recent enquiries.</p>
        <div className="flex w-full gap-2 sm:w-auto">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search submissions..." className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm sm:w-64" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by enquiry status" className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>
      {!visible.length && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">{items.length ? "No enquiries match these filters." : "No enquiries have been submitted."}</p>}
      <div className="grid gap-4 xl:grid-cols-2">
        {visible.map((item) => <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#17105F]">{item.form_type === "admission" ? "Admission application" : "Contact message"}</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">{item.payload["parentName"] || item.payload["name"] || item.payload["studentName"] || "Website visitor"}</h2>
              <p className="mt-1 text-xs text-slate-500">{new Date(item.created_at).toLocaleString()}</p>
            </div>
            <select value={item.status} disabled={busy} onChange={(event) => void updateStatus(item, event.target.value as Enquiry["status"])} aria-label="Enquiry status" className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm font-semibold">
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
            {Object.entries(item.payload).filter(([, value]) => value).map(([key, value]) => <div key={key} className="min-w-0">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{key.replace(/([A-Z])/g, " $1")}</dt>
              <dd className="mt-1 break-words whitespace-pre-wrap text-sm text-slate-700">{value}</dd>
            </div>)}
          </dl>
        </article>)}
      </div>
    </section>
  );
}

function MediaLibrary() {
  const [media, setMedia] = useState<Array<{ id: string; url: string; alt_text: string; width?: number; height?: number; bytes?: number; format?: string; usage: string[] }>>([]);
  const [altText, setAltText] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const load = useCallback(async () => {
    const response = await fetch("/api/cms/media");
    if (!response.ok) throw new Error(await responseMessage(response, "Could not load the media library."));
    const items = await response.json() as typeof media;
    setMedia(items);
    setAltText(Object.fromEntries(items.map((item) => [item.id, item.alt_text ?? ""])));
  }, []);
  useEffect(() => {
    load().catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not load the media library."));
  }, [load]);

  const uploadFile = async (file: File | undefined) => {
    if (!file) return;
    if (!supportedImageTypes.includes(file.type)) {
      setMessage("Unsupported file type.");
      return;
    }
    if (file.size > maxImageUploadBytes) {
      setMessage("Images must be 1 MB or smaller.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const dataUrl = await readImageDataUrl(file);
      const response = await fetch("/api/cms/media/upload", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ dataUrl, altText: file.name }) });
      if (!response.ok) throw new Error(await responseMessage(response, "Image upload failed."));
      await load();
      setMessage("Image uploaded to persistent media storage.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const replaceImage = async (item: (typeof media)[number], file: File | undefined) => {
    if (!file) return;
    if (!supportedImageTypes.includes(file.type)) {
      setMessage("Unsupported file type.");
      return;
    }
    if (file.size > maxImageUploadBytes) {
      setMessage("Images must be 1 MB or smaller.");
      return;
    }
    if (item.usage.length && !window.confirm(`Replace this image in all ${item.usage.length} places where it is used?`)) return;
    setBusy(true);
    setMessage("");
    try {
      const dataUrl = await readImageDataUrl(file);
      const response = await fetch(`/api/cms/media/${item.id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ dataUrl, altText: altText[item.id] ?? item.alt_text ?? "" }),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not replace the image."));
      const result = await response.json() as { referencesUpdated: number; cleanupWarning: boolean };
      await load();
      setMessage(result.cleanupWarning
        ? `Image replaced in ${result.referencesUpdated} references, but the previous Cloudinary file could not be deleted.`
        : `Image replaced in ${result.referencesUpdated} website references.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not replace the image.");
    } finally {
      setBusy(false);
    }
  };

  const saveAltText = async (item: (typeof media)[number]) => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/cms/media/${item.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ altText: altText[item.id] ?? "" }),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not update image alt text."));
      await load();
      setMessage("Image details updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update image details.");
    } finally {
      setBusy(false);
    }
  };

  const deleteImage = async (item: (typeof media)[number]) => {
    if (!window.confirm("Delete this image permanently? Used images cannot be deleted.")) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/cms/media/${item.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not delete the image."));
      await load();
      setMessage("Unused image deleted.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete the image.");
    } finally {
      setBusy(false);
    }
  };
  const visibleMedia = media.filter((item) => `${item.alt_text} ${item.url} ${item.usage.join(" ")}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="space-y-5">
      <label
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => { event.preventDefault(); void uploadFile(event.dataTransfer.files[0]); }}
        className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white text-slate-500 transition-colors hover:border-[#FFB900] hover:bg-[#FFF4D6]/60"
      >
        <Upload className="size-7" /><span className="mt-2 text-sm font-bold">{busy ? "Working..." : "Drop an image here or click to upload"}</span><span className="mt-1 text-xs">JPG, PNG, WebP or SVG · 1 MB max · Cloudinary required</span><input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" className="hidden" disabled={busy} onChange={(event) => { void uploadFile(event.target.files?.[0]); event.currentTarget.value = ""; }} />
      </label>
      {message && <p role="status" className={`text-sm font-semibold ${message.includes("failed") || message.includes("Could not") || message.includes("cannot") || message.includes("still used") ? "text-red-700" : "text-[#17105F]"}`}>{message}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold text-slate-900">Image library ({media.length})</h2>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search images and usage..." className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm sm:max-w-sm" />
      </div>
      {visibleMedia.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">{media.length ? "No images match your search." : "No uploaded images yet. Current website images are included in editable page fields."}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visibleMedia.map((item) => <article key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <img src={item.url} alt={item.alt_text} className="aspect-[4/3] w-full object-cover" />
          <div className="space-y-3 p-4">
            <p className="text-xs text-slate-500">{item.width ?? "?"} × {item.height ?? "?"} · {item.format?.toUpperCase() || "IMAGE"} · {item.bytes ? `${Math.round(item.bytes / 1024)} KB` : "Size unknown"}</p>
            <label className="block text-xs font-semibold text-slate-600">Alt text<input value={altText[item.id] ?? ""} onChange={(event) => setAltText((current) => ({ ...current, [item.id]: event.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-2 text-sm font-normal" /></label>
            <p className="break-all text-[11px] text-slate-500">{item.url}</p>
            <div className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
              <span className="font-bold">{item.usage.length ? `Used in ${item.usage.length} place(s)` : "Unused"}</span>
              {item.usage.slice(0, 3).map((usage) => <span key={usage} className="mt-1 block break-words">{usage}</span>)}
            </div>
            <div className="flex gap-2">
              <button disabled={busy} onClick={() => saveAltText(item)} className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50">Save alt text</button>
              <label className={`cursor-pointer rounded-lg border border-[#FFB900]/50 px-3 py-2 text-center text-xs font-bold text-[#17105F] hover:bg-[#FFF4D6] ${busy ? "pointer-events-none opacity-50" : ""}`}>
                Replace image
                <input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" className="hidden" disabled={busy} onChange={(event) => { void replaceImage(item, event.target.files?.[0]); event.currentTarget.value = ""; }} />
              </label>
              <button disabled={busy || item.usage.length > 0} onClick={() => deleteImage(item)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-40">Delete</button>
            </div>
          </div>
        </article>)}
      </div>
    </section>
  );
}

function SettingsPanel() {
  const [draft, setDraft] = useState<JsonValue>({});
  const [media, setMedia] = useState<MediaOption[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const [response, mediaResponse] = await Promise.all([
      fetch("/api/cms/settings"),
      fetch("/api/cms/media"),
    ]);
    if (!response.ok) throw new Error(await responseMessage(response, "Could not load website settings."));
    const rows = await response.json() as Array<{ key: string; value: { draft?: JsonValue; published?: JsonValue } | JsonValue }>;
    if (mediaResponse.ok) setMedia(await mediaResponse.json() as MediaOption[]);
    const setting = rows.find((row) => row.key === "global_site");
    if (!setting) {
      setReady(false);
      return;
    }
    const stored = setting.value;
    if (stored && typeof stored === "object" && !Array.isArray(stored) && ("draft" in stored || "published" in stored)) {
      setDraft(stored.draft ?? stored.published ?? {});
    } else {
      setDraft(stored);
    }
    setReady(true);
  };

  useEffect(() => {
    load().catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not load website settings."));
  }, []);

  const save = async (publish: boolean) => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/cms/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: "global_site", value: draft, publish }),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Could not save website settings."));
      await load();
      setMessage(publish ? "Website settings published." : "Draft saved. Publish to make it live.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save website settings.");
    } finally {
      setBusy(false);
    }
  };

  if (!ready) return <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-bold">Website settings</h2><p className="mt-2 text-sm text-slate-600">Load the existing website content from Page Management first. Header, footer and contact settings will then appear here.</p></section>;
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-5"><h2 className="text-lg font-bold">Header, footer & contact settings</h2><p className="mt-1 text-sm text-slate-500">Edit navigation links, logo URL, footer content, school contact details and social links. Saving a draft does not change the live site.</p></div>
      <AdminJsonEditor label="Website settings" value={draft} onChange={setDraft} media={media} />
      <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
        <button disabled={busy} onClick={() => save(false)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-bold disabled:opacity-60"><Save className="size-4" /> Save draft</button>
        <button disabled={busy} onClick={() => save(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#17105F] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"><Send className="size-4" /> Publish</button>
      </div>
      {message && <p role="status" className={`mt-4 text-sm font-semibold ${message.startsWith("Could not") ? "text-red-700" : "text-emerald-700"}`}>{message}</p>}
    </section>
  );
}
