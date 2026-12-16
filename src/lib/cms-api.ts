import { v2 as cloudinary } from "cloudinary";
import { createSession, hashPassword, hashToken, requireAdmin, sessionCookie, SESSION_COOKIE, verifyPassword } from "./cms-auth";
import { migrateCms, query } from "./cms-db";

const json = (value: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...headers },
  });

const error = (message: string, status = 400) => json({ error: message }, status);
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function handleCmsApi(request: Request): Promise<Response> {
  if (!process.env.DATABASE_URL) return error("DATABASE_URL is not configured", 503);
  await migrateCms();

  const url = new URL(request.url);
  const path = url.pathname.replace("/api/cms", "");
  const method = request.method.toUpperCase();

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const origin = request.headers.get("origin");
    if (origin) {
      const allowed = new URL(request.url);
      if (new URL(origin).host !== allowed.host) return error("Cross-site request blocked", 403);
    }
  }

  if (path === "/public/pages" && method === "GET") {
    const result = await query<{ slug: string; title: string; published: unknown }>(
      "SELECT slug, title, published FROM pages WHERE status = 'published' ORDER BY title",
    );
    return json(result.rows);
  }

  if (path.startsWith("/public/page/") && method === "GET") {
    const slug = decodeURIComponent(path.slice("/public/page/".length));
    const result = await query<{ id: string; slug: string; title: string; published: Record<string, unknown> }>(
      "SELECT id, slug, title, published FROM pages WHERE slug = $1 AND status = 'published'",
      [slug],
    );
    if (!result.rows[0]) return json({ slug, title: slug, published: {} });
    const page = result.rows[0];
    const sections = await query<{ key: string; published: Record<string, unknown> }>(
      "SELECT key, published FROM page_sections WHERE page_id = $1",
      [page.id],
    );
    const published = { ...page.published };
    for (const section of sections.rows) {
      if (section.published && typeof section.published === "object") published[section.key] = section.published;
    }
    return json({ slug: page.slug, title: page.title, published });
  }

  if (path === "/setup" && method === "POST") {
    if (!process.env.CMS_SETUP_TOKEN) return error("CMS setup is disabled", 403);
    const body = (await readJson(request)) as { token?: string; email?: string; password?: string; name?: string } | null;
    if (!body || body.token !== process.env.CMS_SETUP_TOKEN) return error("Invalid setup token", 403);
    const email = String(body.email ?? process.env.ADMIN_SETUP_EMAIL ?? "").trim().toLowerCase();
    const password = String(body.password ?? process.env.ADMIN_SETUP_PASSWORD ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12) {
      return error("A valid email and password of at least 12 characters are required");
    }
    const existing = await query("SELECT id FROM admin_users LIMIT 1");
    if (existing.rowCount) return error("An administrator already exists", 409);
    const result = await query<{ id: string }>(
      `INSERT INTO admin_users (email, password_hash, name)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [email, await hashPassword(password), String(body.name ?? "Administrator").slice(0, 80)],
    );
    const token = await createSession(result.rows[0]!.id);
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(token) });
  }

  if (path === "/auth/login" && method === "POST") {
    const body = (await readJson(request)) as { email?: string; password?: string } | null;
    if (!body?.email || !body.password) return error("Email and password are required");
    const key = String(body.email).trim().toLowerCase();
    const now = Date.now();
    const attempt = loginAttempts.get(key);
    if (attempt && attempt.resetAt > now && attempt.count >= 8) {
      return error("Too many login attempts. Try again later.", 429);
    }
    if (!attempt || attempt.resetAt <= now) loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    else attempt.count += 1;
    const result = await query<{ id: string; password_hash: string }>(
      "SELECT id, password_hash FROM admin_users WHERE lower(email) = $1",
      [String(body.email).trim().toLowerCase()],
    );
    const user = result.rows[0];
    if (!user || !(await verifyPassword(body.password, user.password_hash))) {
      return error("Invalid email or password", 401);
    }
    const token = await createSession(user.id);
    await query(
      "INSERT INTO activity_logs (user_id, action, entity_type) VALUES ($1, 'admin.login', 'admin')",
      [user.id],
    );
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(token) });
  }

  if (path === "/auth/logout" && method === "POST") {
    const cookie = (request.headers.get("cookie") ?? "").split(";").map((item) => item.trim()).find((item) => item.startsWith(`${SESSION_COOKIE}=`));
    if (cookie) {
      const token = cookie.slice(SESSION_COOKIE.length + 1);
      await query("DELETE FROM admin_sessions WHERE token_hash = $1", [hashToken(token)]);
    }
    const secure = process.env.VERCEL === "1" ? "; Secure" : "";
    return json({ ok: true }, 200, { "set-cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}` });
  }

  const admin = await requireAdmin(request);
  if (!admin) return error("Unauthorized", 401);

  if (path === "/auth/me" && method === "GET") return json({ user: admin });

  if (path === "/pages" && method === "GET") {
    const result = await query(
      `SELECT p.id, p.slug, p.title, p.status, p.updated_at,
              COALESCE(json_agg(json_build_object('id', s.id, 'key', s.key, 'label', s.label, 'type', s.type, 'draft', s.draft, 'published', s.published)
                ORDER BY s.label) FILTER (WHERE s.id IS NOT NULL), '[]') AS sections
         FROM pages p LEFT JOIN page_sections s ON s.page_id = p.id
        GROUP BY p.id ORDER BY p.title`,
    );
    return json(result.rows);
  }

  if (path === "/pages/seed" && method === "POST") {
    const pages = [
      ["home", "Home"],
      ["about", "About"],
      ["academics", "Academics"],
      ["programs", "Programs"],
      ["campus-life", "Campus Life"],
      ["admissions", "Admissions"],
      ["activities", "Student Activities"],
      ["faculty", "Faculty"],
      ["gallery", "Gallery"],
      ["events", "Events"],
      ["news", "News"],
      ["blog", "Journal"],
      ["resources", "Resources"],
      ["contact", "Contact"],
    ];
    for (const [slug, title] of pages) {
      await query(
        `INSERT INTO pages (slug, title, status, published)
         VALUES ($1, $2, 'published', '{}'::jsonb)
         ON CONFLICT (slug) DO NOTHING`,
        [slug, title],
      );
      const page = await query<{ id: string }>("SELECT id FROM pages WHERE slug = $1", [slug]);
      const pageId = page.rows[0]!.id;
      for (const [key, label] of [["hero", "Hero Section"], ["introduction", "Introduction"], ["cards", "Cards"], ["announcement_ticker", "Announcement Ticker"], ["it_courses", "IT Courses Promotion"], ["cta", "Call to Action"], ["footer", "Footer"]]) {
        await query(
          `INSERT INTO page_sections (page_id, key, label, draft, published)
           VALUES ($1, $2, $3, '{}'::jsonb, '{}'::jsonb)
           ON CONFLICT (page_id, key) DO NOTHING`,
          [pageId, key, label],
        );
      }
    }
    await query("INSERT INTO activity_logs (user_id, action, entity_type) VALUES ($1, 'cms.pages.seed', 'pages')", [admin.id]);
    return json({ ok: true });
  }

  if (path.startsWith("/sections/") && method === "POST") {
    const sectionId = path.slice("/sections/".length);
    const body = (await readJson(request)) as { draft?: unknown; publish?: boolean } | null;
    if (!body || typeof body.draft !== "object") return error("Section draft is required");
    const updated = await query<{ page_id: string; key: string }>(
      `UPDATE page_sections
          SET draft = $1::jsonb,
              published = CASE WHEN $2 THEN $1::jsonb ELSE published END,
              updated_at = NOW()
        WHERE id = $3
        RETURNING page_id, key`,
      [JSON.stringify(body.draft), body.publish === true, sectionId],
    );
    if (body.publish === true && updated.rows[0]) {
      await query(
        `UPDATE pages
            SET published = jsonb_set(COALESCE(published, '{}'::jsonb), $1::text[], $2::jsonb, true),
                updated_at = NOW()
          WHERE id = $3`,
        [`{${updated.rows[0].key}}`, JSON.stringify(body.draft), updated.rows[0].page_id],
      );
    }
    await query(
      "INSERT INTO activity_logs (user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, 'page_section', $3, $4)",
      [admin.id, body.publish ? "cms.section.publish" : "cms.section.save_draft", sectionId, JSON.stringify({})],
    );
    return json({ ok: true });
  }

  if (path === "/media" && method === "GET") {
    const result = await query("SELECT * FROM media_assets ORDER BY created_at DESC");
    return json(result.rows);
  }

  if (path === "/media/upload" && method === "POST") {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return error("Cloudinary is not configured", 503);
    }
    const body = (await readJson(request)) as { dataUrl?: string; altText?: string } | null;
    if (!body?.dataUrl?.startsWith("data:image/")) return error("A valid image data URL is required");
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    const uploaded = await cloudinary.uploader.upload(body.dataUrl, {
      folder: process.env.CLOUDINARY_FOLDER || "unique-edtech",
      resource_type: "image",
    });
    const result = await query(
      `INSERT INTO media_assets (url, public_id, alt_text, width, height, bytes, format)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [uploaded.secure_url, uploaded.public_id, body.altText ?? "", uploaded.width ?? null, uploaded.height ?? null, uploaded.bytes ?? null, uploaded.format ?? null],
    );
    return json(result.rows[0], 201);
  }

  if (path === "/dashboard" && method === "GET") {
    const pages = await query("SELECT COUNT(*)::int AS count FROM pages");
    const sections = await query("SELECT COUNT(*)::int AS count FROM page_sections");
    const media = await query("SELECT COUNT(*)::int AS count FROM media_assets");
    const announcements = await query("SELECT COUNT(*)::int AS count FROM announcements");
    const activity = await query("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 10");
    return json({
      counts: {
        pages: pages.rows[0]?.count ?? 0,
        sections: sections.rows[0]?.count ?? 0,
        media: media.rows[0]?.count ?? 0,
        announcements: announcements.rows[0]?.count ?? 0,
      },
      activity: activity.rows,
    });
  }

  if (path === "/announcements" && method === "GET") {
    const result = await query("SELECT * FROM announcements ORDER BY created_at DESC");
    return json(result.rows);
  }

  if (path === "/announcements" && method === "POST") {
    const body = (await readJson(request)) as { title?: string; body?: string; status?: string } | null;
    if (!body?.title) return error("Announcement title is required");
    const result = await query(
      `INSERT INTO announcements (title, body, status)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [String(body.title).slice(0, 200), String(body.body ?? "").slice(0, 5000), body.status === "published" ? "published" : "draft"],
    );
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.announcement.save', 'announcement', $2)", [admin.id, result.rows[0].id]);
    return json(result.rows[0], 201);
  }

  if (path === "/settings" && method === "GET") {
    const result = await query("SELECT key, value, updated_at FROM site_settings ORDER BY key");
    return json(result.rows);
  }

  if (path === "/settings" && method === "PUT") {
    const body = (await readJson(request)) as { key?: string; value?: unknown } | null;
    if (!body?.key || typeof body.value !== "object") return error("Setting key and value are required");
    await query(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [String(body.key).slice(0, 100), JSON.stringify(body.value)],
    );
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.settings.save', 'setting', $2)", [admin.id, body.key]);
    return json({ ok: true });
  }

  return error("Unknown CMS API route", 404);
}
