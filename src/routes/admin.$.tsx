import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode, type ChangeEvent } from "react";
import {
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Save,
  Send,
  Settings,
  Upload,
} from "lucide-react";
import logo from "@/assets/logo-256.webp";

type AdminUser = { id: string; email: string; name: string; role: string };
type CmsSection = { id: string; key: string; label: string; type: string; draft: Record<string, unknown>; published: Record<string, unknown> };
type CmsPage = { id: string; slug: string; title: string; status: string; updated_at: string; sections: CmsSection[] };

export const Route = createFileRoute("/admin/$")({
  component: AdminApp,
});

function AdminApp() {
  const navigate = useNavigate();
  const path = Route.useParams()._splat ?? "";
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [view, setView] = useState(path.includes("homepage") ? "homepage" : path.includes("pages") ? "pages" : path.includes("media") ? "media" : path.includes("settings") ? "settings" : "dashboard");

  useEffect(() => {
    fetch("/api/cms/auth/me", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => setUser(value?.user ?? null))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!checking && !user && path !== "login") navigate({ to: "/admin/login" });
  }, [checking, user, path, navigate]);

  if (checking) return <div className="grid min-h-screen place-items-center bg-slate-50 text-slate-600">Loading secure admin...</div>;
  if (!user) return <Login onLogin={setUser} />;

  const logout = async () => {
    await fetch("/api/cms/auth/logout", { method: "POST" });
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white md:flex md:flex-col">
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-5">
          <img src={logo} alt="Unique EdTech" width={48} height={48} className="h-12 w-12 rounded-xl border border-slate-100 object-contain p-1" />
          <div><p className="font-bold">Unique CMS</p><p className="text-xs text-slate-500">School management</p></div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          <NavButton active={view === "dashboard"} icon={<LayoutDashboard />} label="Dashboard" onClick={() => setView("dashboard")} />
          <NavButton active={view === "homepage"} icon={<ImageIcon />} label="Homepage Sections" onClick={() => setView("homepage")} />
          <NavButton active={view === "pages"} icon={<Menu />} label="Manage Pages" onClick={() => setView("pages")} />
          <NavButton active={view === "media"} icon={<ImageIcon />} label="Media Library" onClick={() => setView("media")} />
          <NavButton active={view === "settings"} icon={<Settings />} label="Website Settings" onClick={() => setView("settings")} />
        </nav>
        <button onClick={logout} className="m-3 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"><LogOut className="size-5" /> Logout</button>
      </aside>
      <main className="md:ml-64">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Content management</p><h1 className="text-xl font-bold">{view === "dashboard" ? "Dashboard" : view === "homepage" ? "Homepage Sections" : view === "pages" ? "Manage Pages" : view === "media" ? "Media Library" : "Website Settings"}</h1></div>
          <div className="text-right"><p className="text-sm font-semibold">{user.name}</p><p className="text-xs text-slate-500">{user.email}</p></div>
        </header>
        <div className="p-4 md:p-8">
          {view === "dashboard" && <Dashboard />}
          {view === "homepage" && <HomepageEditor />}
          {view === "pages" && <PagesEditor />}
          {view === "media" && <MediaLibrary />}
          {view === "settings" && <SettingsPanel />}
        </div>
      </main>
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: { active: boolean; icon: ReactNode; label: string; onClick: () => void }) {
  return <button onClick={onClick} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold ${active ? "bg-[#21156a] text-white" : "text-slate-600 hover:bg-slate-50"}`}><span className="[&>svg]:size-5">{icon}</span>{label}</button>;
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
    <div className="grid min-h-screen place-items-center bg-[linear-gradient(135deg,#f8fafc,#ede9fe)] px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <img src={logo} alt="Unique EdTech" width={64} height={64} className="mx-auto h-16 w-16 rounded-2xl border border-slate-100 object-contain p-1" />
        <h1 className="mt-5 text-center text-2xl font-bold">Admin login</h1>
        <p className="mt-2 text-center text-sm text-slate-500">Unique School System CMS</p>
        <form onSubmit={setup ? firstAdminSetup : login} className="mt-8 space-y-5">
          {setup && <><Field label="Administrator name" value={name} onChange={setName} /><Field label="Setup token" value={setupToken} onChange={setSetupToken} /></>}
          <Field label="Email" type="email" value={email} onChange={setEmail} />
          <Field label="Password" type="password" value={password} onChange={setPassword} />
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="w-full rounded-lg bg-[#21156a] px-4 py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? "Please wait..." : setup ? "Create first administrator" : "Sign in"}</button>
        </form>
        <button type="button" onClick={() => { setSetup((value) => !value); setError(""); }} className="mt-5 w-full text-center text-sm font-semibold text-violet-700">{setup ? "Back to login" : "First-time secure setup"}</button>
      </div>
    </div>
  );
}

function Field({ label, type = "text", value, onChange }: { label: string; type?: string; value: string; onChange: (value: string) => void }) {
  return <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span><input required type={type} value={value} onChange={(event) => onChange(event.target.value)} className="h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-violet-700 focus:ring-2 focus:ring-violet-100" /></label>;
}

function HomepageEditor() {
  const [active, setActive] = useState<"ticker" | "courses">("ticker");
  const [section, setSection] = useState<CmsSection | null>(null);
  const [draft, setDraft] = useState("{}");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/cms/pages").then((r) => r.ok ? r.json() : []).then((pages: CmsPage[]) => {
      const home = pages.find((page) => page.slug === "home");
      const key = active === "ticker" ? "announcement_ticker" : "it_courses";
      const item = home?.sections.find((candidate) => candidate.key === key);
      if (item) {
        setSection(item);
        const defaults = active === "ticker"
          ? { enabled: true, label: "ANNOUNCEMENTS", speed: 36, announcements: ["Shaping Bright Futures Through Quality Education.", "Admissions Open – Join Unique School System.", "Empowering Students With Knowledge, Skills & Confidence.", "Excellence in Education, Innovation in Learning."] }
          : { enabled: true, heading: "Upgrade Your Skills. Shape Your Future.", subtitle: "Explore professional IT courses with exclusive admission offers and take your first step towards a successful digital career.", autoplay: true, interval: 5000, courses: [{ enabled: true, title: "Web Development", description: "Build modern, responsive websites and practical digital products.", badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/contact" }, { enabled: true, title: "Graphic Design & UI/UX", description: "Create engaging visual identities and intuitive user experiences.", badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/contact" }, { enabled: true, title: "Digital Marketing", description: "Learn practical strategies for content, campaigns and online growth.", badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/contact" }, { enabled: true, title: "Python & Artificial Intelligence", description: "Explore programming, automation and foundations of intelligent systems.", badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/programs/artificial-intelligence" }] };
        const value = item.draft && Object.keys(item.draft).length ? item.draft : item.published && Object.keys(item.published).length ? item.published : defaults;
        setDraft(JSON.stringify(value, null, 2));
      }
    }).catch(() => setMessage("Could not load homepage sections."));
  }, [active]);

  const save = async (publish: boolean) => {
    if (!section) return;
    let parsed: unknown;
    try { parsed = JSON.parse(draft); } catch { setMessage("Content JSON is invalid."); return; }
    const response = await fetch(`/api/cms/sections/${section.id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draft: parsed, publish }),
    });
    setMessage(response.ok ? (publish ? "Homepage section published." : "Homepage section draft saved.") : "Save failed.");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <button onClick={() => setActive("ticker")} className={`w-full rounded-lg px-3 py-3 text-left text-sm ${active === "ticker" ? "bg-violet-50 font-bold text-violet-800" : "hover:bg-slate-50"}`}>Announcement Ticker</button>
        <button onClick={() => setActive("courses")} className={`mt-1 w-full rounded-lg px-3 py-3 text-left text-sm ${active === "courses" ? "bg-violet-50 font-bold text-violet-800" : "hover:bg-slate-50"}`}>IT Courses Carousel</button>
      </aside>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold">{active === "ticker" ? "Announcement ticker" : "IT courses promotional carousel"}</h2>
        <p className="mt-2 text-sm text-slate-500">Edit the structured content below. Images can be uploaded through Media Library and pasted as image URLs in the course objects.</p>
        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={24} className="mt-4 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm outline-none focus:border-violet-700" />
        <div className="mt-4 flex flex-wrap gap-3">
          <button onClick={() => save(false)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold"><Save className="size-4" /> Save draft</button>
          <button onClick={() => save(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#21156a] px-4 py-2 text-sm font-bold text-white"><Send className="size-4" /> Publish</button>
        </div>
        {message && <p className="mt-3 text-sm font-semibold text-violet-700">{message}</p>}
      </section>
    </div>
  );
}

function Dashboard() {
  const [data, setData] = useState<{ counts: Record<string, number>; activity: Array<{ action: string; created_at: string }> } | null>(null);
  useEffect(() => {
    fetch("/api/cms/dashboard").then((r) => r.ok ? r.json() : null).then(setData).catch(() => undefined);
  }, []);
  const cards = data ? [
    ["Website pages", data.counts.pages],
    ["Editable sections", data.counts.sections],
    ["Media assets", data.counts.media],
    ["Announcements", data.counts.announcements],
  ] : [];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => <div key={String(label)} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-3 text-3xl font-bold text-[#21156a]">{value as number}</p></div>)}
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
  const [selected, setSelected] = useState<CmsPage | null>(null);
  const [section, setSection] = useState<CmsSection | null>(null);
  const [draft, setDraft] = useState("{}");
  const [message, setMessage] = useState("");

  const load = () => fetch("/api/cms/pages").then((r) => r.ok ? r.json() : []).then((value: CmsPage[]) => {
    setPages(value);
    if (value[0] && !selected) setSelected(value[0]);
  }).catch(() => undefined);

  useEffect(() => { load(); }, []);

  const chooseSection = (item: CmsSection) => {
    setSection(item);
    setDraft(JSON.stringify(item.draft && Object.keys(item.draft).length ? item.draft : item.published, null, 2));
  };

  const save = async (publish: boolean) => {
    if (!section) return;
    let parsed: unknown;
    try { parsed = JSON.parse(draft); } catch { setMessage("Draft JSON is invalid."); return; }
    const response = await fetch(`/api/cms/sections/${section.id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draft: parsed, publish }),
    });
    setMessage(response.ok ? (publish ? "Published successfully." : "Draft saved.") : "Save failed.");
    if (response.ok) load();
  };

  const seed = async () => {
    await fetch("/api/cms/pages/seed", { method: "POST" });
    setMessage("Website pages and sections have been restored.");
    load();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[250px_220px_minmax(0,1fr)]">
      <aside className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="mb-3 flex items-center justify-between px-2"><h2 className="font-bold">Pages</h2><button onClick={seed} className="text-xs font-bold text-violet-700">Seed</button></div>
        <div className="space-y-1">
          {pages.map((page) => <button key={page.id} onClick={() => { setSelected(page); setSection(null); }} className={`w-full rounded-lg px-3 py-2 text-left text-sm ${selected?.id === page.id ? "bg-violet-50 font-bold text-violet-800" : "hover:bg-slate-50"}`}>{page.title}</button>)}
          {!pages.length && <p className="p-2 text-sm text-slate-500">No pages found. Choose Seed.</p>}
        </div>
      </aside>
      <aside className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <h2 className="mb-3 px-2 font-bold">Sections</h2>
        <div className="space-y-1">
          {(selected?.sections ?? []).map((item) => <button key={item.id} onClick={() => chooseSection(item)} className={`w-full rounded-lg px-3 py-2 text-left text-sm ${section?.id === item.id ? "bg-slate-100 font-bold" : "hover:bg-slate-50"}`}>{item.label}</button>)}
        </div>
      </aside>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        {section ? <>
          <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase text-slate-400">{selected?.title}</p><h2 className="mt-1 text-lg font-bold">{section.label}</h2></div></div>
          <p className="mt-4 text-xs text-slate-500">Structured content JSON. Use fields such as heading, description, image, ctaText, ctaHref, title, text and cards.</p>
          <textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={20} className="mt-3 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm outline-none focus:border-violet-700" />
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={() => save(false)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold"><Save className="size-4" /> Save draft</button>
            <button onClick={() => save(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#21156a] px-4 py-2 text-sm font-bold text-white"><Send className="size-4" /> Publish</button>
          </div>
          {message && <p className="mt-3 text-sm font-semibold text-violet-700">{message}</p>}
        </> : <div className="grid min-h-72 place-items-center text-sm text-slate-500">Select a page and section to edit.</div>}
      </section>
    </div>
  );
}

function MediaLibrary() {
  const [media, setMedia] = useState<Array<{ id: string; url: string; width?: number; height?: number; bytes?: number; format?: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const load = () => fetch("/api/cms/media").then((r) => r.ok ? r.json() : []).then(setMedia).catch(() => undefined);
  useEffect(() => { load(); }, []);
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/svg+xml"].includes(file.type)) {
      setMessage("Unsupported file type.");
      return;
    }
    setBusy(true);
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.readAsDataURL(file);
    });
    const response = await fetch("/api/cms/media/upload", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ dataUrl, altText: file.name }) });
    setMessage(response.ok ? "Image uploaded." : (await response.json()).error || "Upload failed.");
    if (response.ok) load();
    setBusy(false);
  };
  return (
    <section className="space-y-5">
      <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white text-slate-500">
        <Upload className="size-7" /><span className="mt-2 text-sm font-bold">{busy ? "Uploading..." : "Upload JPG, PNG, WebP or SVG"}</span><input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" className="hidden" onChange={upload} />
      </label>
      {message && <p className="text-sm font-semibold text-violet-700">{message}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {media.map((item) => <article key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><img src={item.url} alt="" className="aspect-[4/3] w-full object-cover" /><div className="p-3 text-xs text-slate-500">{item.width} x {item.height} · {item.format?.toUpperCase()} · {item.bytes ? Math.round(item.bytes / 1024) + " KB" : ""}</div></article>)}
      </div>
    </section>
  );
}

function SettingsPanel() {
  return <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-bold">Website settings</h2><p className="mt-2 text-sm text-slate-500">School contact and SEO settings can be added here after the first CMS seed. Public fallbacks remain active until values are published.</p></div>;
}
