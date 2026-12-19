import { v2 as cloudinary } from "cloudinary";
import { createSession, getCookie, hashPassword, hashToken, requireAdmin, sessionCookie, SESSION_COOKIE, verifyPassword } from "./cms-auth";
import { migrateCms, query, transaction } from "./cms-db";
import { cmsPageSeeds, defaultSiteSettings, getSeedMedia, getSeedSections } from "./cms-content";

const json = (value: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...headers },
  });

const error = (message: string, status = 400) => json({ error: message }, status);
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const submissionAttempts = new Map<string, { count: number; resetAt: number }>();
const maxCmsImageBytes = 1024 * 1024;

function isValidCmsImageDataUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = /^data:image\/(?:jpeg|png|webp|svg\+xml);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(value);
  if (!match) return false;
  const encoded = match[1]!;
  if (encoded.length % 4 !== 0) return false;
  const padding = encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0;
  return encoded.length * 3 / 4 - padding <= maxCmsImageBytes;
}

function validateSubmission(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  if (body["formType"] !== "contact" && body["formType"] !== "admission") return null;
  const keys = body["formType"] === "contact"
    ? ["name", "phone", "email", "subject", "message"]
    : ["studentName", "dateOfBirth", "course", "previousSchool", "parentName", "relation", "phone", "email", "address", "notes"];
  const payload: Record<string, string> = {};
  for (const key of keys) {
    const field = body["payload"] && typeof body["payload"] === "object" && !Array.isArray(body["payload"])
      ? (body["payload"] as Record<string, unknown>)[key]
      : undefined;
    if (field !== undefined && typeof field !== "string") return null;
    if (typeof field === "string" && field.length > 2000) return null;
    payload[key] = typeof field === "string" ? field.trim() : "";
  }
  const required = body["formType"] === "contact"
    ? ["name", "phone", "message"]
    : ["studentName", "course", "parentName", "phone"];
  if (required.some((key) => !payload[key])) return null;
  if (payload["email"] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload["email"])) return null;
  return { formType: body["formType"], payload };
}

function allowSubmission(request: Request) {
  const now = Date.now();
  for (const [key, value] of submissionAttempts) {
    if (value.resetAt <= now) submissionAttempts.delete(key);
  }
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const attempt = submissionAttempts.get(address);
  if (attempt && attempt.count >= 5 && attempt.resetAt > now) return false;
  if (!attempt || attempt.resetAt <= now) {
    submissionAttempts.set(address, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    attempt.count += 1;
  }
  return true;
}

function findExactStrings(value: unknown, target: string, path: string, matches: string[]) {
  if (value === target) {
    matches.push(path);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => findExactStrings(item, target, `${path}[${index}]`, matches));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, item]) => findExactStrings(item, target, `${path}.${key}`, matches));
  }
}

function replaceExactStrings(value: unknown, target: string, replacement: string): { value: unknown; count: number } {
  if (value === target) return { value: replacement, count: 1 };
  if (Array.isArray(value)) {
    let count = 0;
    const updated = value.map((item) => {
      const result = replaceExactStrings(item, target, replacement);
      count += result.count;
      return result.value;
    });
    return { value: updated, count };
  }
  if (value && typeof value === "object") {
    let count = 0;
    const updated = Object.fromEntries(Object.entries(value).map(([key, item]) => {
      const result = replaceExactStrings(item, target, replacement);
      count += result.count;
      return [key, result.value];
    }));
    return { value: updated, count };
  }
  return { value, count: 0 };
}

async function mediaUsage(url: string) {
  const [pages, sections, settings] = await Promise.all([
    query<{ id: string; slug: string; title: string; draft: unknown; published: unknown }>(
      "SELECT id, slug, title, draft, published FROM pages",
    ),
    query<{ page_id: string; label: string; draft: unknown; published: unknown }>(
      "SELECT page_id, label, draft, published FROM page_sections",
    ),
    query<{ key: string; value: unknown }>("SELECT key, value FROM site_settings"),
  ]);
  const pageLabels = new Map(pages.rows.map((page) => [page.id, page.title || page.slug]));
  const sources: Array<{ label: string; value: unknown }> = [];
  for (const page of pages.rows) {
    sources.push({ label: `${page.title} page`, value: page.published });
    sources.push({ label: `${page.title} draft`, value: page.draft });
  }
  for (const section of sections.rows) {
    const pageTitle = pageLabels.get(section.page_id) ?? "Website";
    sources.push({ label: `${pageTitle} / ${section.label}`, value: section.published });
    sources.push({ label: `${pageTitle} / ${section.label} draft`, value: section.draft });
  }
  for (const setting of settings.rows) {
    sources.push({ label: `Website settings / ${setting.key}`, value: setting.value });
  }
  const references = new Set<string>();
  for (const source of sources) {
    const matches: string[] = [];
    findExactStrings(source.value, url, "$", matches);
    for (const match of matches) references.add(`${source.label} ${match}`);
  }
  return [...references];
}

async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function handleCmsApi(request: Request): Promise<Response> {
  if (!process.env["DATABASE_URL"]) return error("DATABASE_URL is not configured", 503);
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
    return json({ slug: page.slug, title: page.title, published, sectionOrder: sections.rows.map((section) => section.key) });
  }

  if (path === "/public/settings" && method === "GET") {
    const result = await query<{ value: Record<string, unknown> }>(
      "SELECT value FROM site_settings WHERE key = 'global_site'",
    );
    const stored = result.rows[0]?.value;
    const published = stored?.["published"];
    return json(published && typeof published === "object" ? published : stored ?? defaultSiteSettings);
  }

  if (path === "/public/announcements" && method === "GET") {
    const now = new Date().toISOString();
    const result = await query(
      `SELECT id, title, body, starts_at, ends_at
         FROM announcements
        WHERE status = 'published'
          AND (starts_at IS NULL OR starts_at <= $1::timestamptz)
          AND (ends_at IS NULL OR ends_at >= $1::timestamptz)
        ORDER BY created_at DESC
        LIMIT 50`,
      [now],
    );
    return json(result.rows);
  }

  if (path === "/public/news" && method === "GET") {
    const category = url.searchParams.get("category")?.trim();
    const q = url.searchParams.get("q")?.trim();
    const conditions = ["status = 'published'"];
    const params: unknown[] = [];
    if (category && category !== "All") {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (q) {
      params.push(`%${q}%`);
      conditions.push(`(title ILIKE $${params.length} OR excerpt ILIKE $${params.length} OR content ILIKE $${params.length})`);
    }
    const result = await query(
      `SELECT id, slug, title, excerpt, content, category, cover_image, images, published_at, featured, sort_order
         FROM news_articles
        WHERE ${conditions.join(" AND ")}
        ORDER BY featured DESC, sort_order ASC, published_at DESC
        LIMIT 100`,
      params,
    );
    return json(result.rows);
  }

  if (path.startsWith("/public/news/") && method === "GET") {
    const slug = decodeURIComponent(path.replace("/public/news/", "")).trim();
    const result = await query(
      `SELECT id, slug, title, excerpt, content, category, cover_image, images, published_at, featured
         FROM news_articles
        WHERE slug = $1 AND status = 'published'
        LIMIT 1`,
      [slug],
    );
    if (!result.rows[0]) return error("News article not found", 404);
    return json(result.rows[0]);
  }

  if (path === "/public/gallery" && method === "GET") {
    const category = url.searchParams.get("category")?.trim();
    const params: unknown[] = [];
    const where = category && category !== "All" ? (params.push(category), "WHERE status = 'published' AND category = $1") : "WHERE status = 'published'";
    const result = await query(
      `SELECT id, title, description, category, image_url, alt_text, sort_order, created_at
         FROM gallery_items
        ${where}
        ORDER BY sort_order ASC, created_at DESC
        LIMIT 300`,
      params,
    );
    return json(result.rows);
  }

  if (path === "/enquiries" && method === "POST") {
    if (!allowSubmission(request)) return error("Too many submissions. Please try again later.", 429);
    const submission = validateSubmission(await readJson(request));
    if (!submission) return error("Please check the required form details and try again.");
    const result = await query(
      `INSERT INTO contact_submissions (form_type, payload)
       VALUES ($1, $2::jsonb)
       RETURNING id, form_type, status, created_at`,
      [submission.formType, JSON.stringify(submission.payload)],
    );
    const record = result.rows[0];
    if (!record) return error("Your enquiry could not be saved", 500);
    return json({ id: record["id"], received: true }, 201);
  }

  if (path === "/setup" && method === "POST") {
    if (!process.env["CMS_SETUP_TOKEN"]) return error("CMS setup is disabled", 403);
    const body = (await readJson(request)) as { token?: string; email?: string; password?: string; name?: string } | null;
    if (!body || body.token !== process.env["CMS_SETUP_TOKEN"]) return error("Invalid setup token", 403);
    const email = String(body.email ?? process.env["ADMIN_SETUP_EMAIL"] ?? "").trim().toLowerCase();
    const password = String(body.password ?? process.env["ADMIN_SETUP_PASSWORD"] ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12) {
      return error("A valid email and password of at least 12 characters are required");
    }
    const existing = await query("SELECT id FROM admin_users LIMIT 1");
    if (existing.rowCount) return error("An administrator already exists", 409);
    const result = await query<{ id: string }>(
      `INSERT INTO admin_users (email, password_hash, name)
       VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING
       RETURNING id`,
      [email, await hashPassword(password), String(body.name ?? "Administrator").slice(0, 80)],
    );
    const userId = result.rows[0]?.id;
    if (!userId) return error("An administrator already exists", 409);
    const token = await createSession(userId);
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
      `SELECT id, password_hash
         FROM admin_users
        WHERE role = 'admin'
          AND id = (
            SELECT id FROM admin_users
             WHERE role = 'admin'
             ORDER BY created_at, id
             LIMIT 1
          )
          AND lower(email) = $1`,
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
    const secure = process.env["VERCEL"] === "1" ? "; Secure" : "";
    return json({ ok: true }, 200, { "set-cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}` });
  }

  const admin = await requireAdmin(request);
  if (!admin) return error("Unauthorized", 401);

  if (path === "/auth/me" && method === "GET") return json({ user: admin });

  if (path === "/auth/credentials" && method === "PATCH") {
    const body = await readJson(request) as {
      currentPassword?: unknown;
      email?: unknown;
      name?: unknown;
      newPassword?: unknown;
    } | null;
    if (!body || typeof body.currentPassword !== "string" || typeof body.email !== "string" || typeof body.name !== "string") {
      return error("Current password, name, and email are required");
    }
    const email = body.email.trim().toLowerCase();
    const name = body.name.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return error("Enter a valid email address");
    }
    if (!name || name.length > 80) return error("Name must be between 1 and 80 characters");
    if (body.newPassword !== undefined && typeof body.newPassword !== "string") {
      return error("New password must be a string");
    }
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    if (newPassword && newPassword.length < 12) {
      return error("New password must be at least 12 characters");
    }

    const passwordRecord = await query<{ password_hash: string }>(
      "SELECT password_hash FROM admin_users WHERE id = $1 AND role = 'admin'",
      [admin.id],
    );
    const currentHash = passwordRecord.rows[0]?.password_hash;
    if (!currentHash || !(await verifyPassword(body.currentPassword, currentHash))) {
      return error("Current password is incorrect", 401);
    }
    const emailInUse = await query<{ id: string }>(
      "SELECT id FROM admin_users WHERE lower(email) = $1 AND id <> $2 LIMIT 1",
      [email, admin.id],
    );
    if (emailInUse.rows[0]) return error("That email address is already in use");

    const sessionToken = getCookie(request, SESSION_COOKIE);
    if (!sessionToken) return error("Your session has expired. Sign in again.", 401);
    const passwordHash = newPassword ? await hashPassword(newPassword) : currentHash;
    const updated = await query<{ id: string; email: string; name: string; role: string }>(
      `WITH updated AS (
         UPDATE admin_users
            SET email = $1, name = $2, password_hash = $3, updated_at = NOW()
          WHERE id = $4 AND role = 'admin'
          RETURNING id, email, name, role
       ), revoked_sessions AS (
         DELETE FROM admin_sessions AS session
          USING updated
          WHERE session.user_id = updated.id
            AND session.token_hash <> $5
          RETURNING session.id
       )
       SELECT id, email, name, role FROM updated`,
      [email, name, passwordHash, admin.id, hashToken(sessionToken)],
    );
    const updatedAdmin = updated.rows[0];
    if (!updatedAdmin) return error("Administrator account could not be updated", 404);
    await query(
      "INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'admin.credentials.update', 'admin', $1)",
      [admin.id],
    );
    return json({ user: updatedAdmin });
  }

  if (path === "/enquiries" && method === "GET") {
    const result = await query(
      `SELECT id, form_type, payload, status, created_at, updated_at
         FROM contact_submissions
        ORDER BY created_at DESC
        LIMIT 200`,
    );
    return json(result.rows);
  }

  if (path.startsWith("/enquiries/") && method === "PATCH") {
    const submissionId = path.slice("/enquiries/".length);
    const body = (await readJson(request)) as { status?: unknown } | null;
    if (!body || !["new", "reviewed", "closed"].includes(String(body.status))) {
      return error("Choose a valid enquiry status");
    }
    const updated = await query(
      `UPDATE contact_submissions
          SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING id, form_type, payload, status, created_at, updated_at`,
      [body.status, submissionId],
    );
    if (!updated.rows[0]) return error("Enquiry not found", 404);
    await query(
      "INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.enquiry.update', 'enquiry', $2)",
      [admin.id, submissionId],
    );
    return json(updated.rows[0]);
  }

  if (path === "/pages" && method === "GET") {
    const result = await query(
      `SELECT p.id, p.slug, p.title, p.status, p.updated_at,
              COALESCE(json_agg(json_build_object('id', s.id, 'key', s.key, 'label', s.label, 'type', s.type, 'draft', s.draft, 'published', s.published)
                ORDER BY s.sort_order, s.label) FILTER (WHERE s.id IS NOT NULL), '[]') AS sections
         FROM pages p LEFT JOIN page_sections s ON s.page_id = p.id
        GROUP BY p.id ORDER BY p.title`,
    );
    return json(result.rows);
  }

  if (path === "/pages/seed" && method === "POST") {
    for (const page of cmsPageSeeds) {
      await query(
        `INSERT INTO pages (slug, title, status, draft, published)
         VALUES ($1, $2, 'published', $3::jsonb, $3::jsonb)
         ON CONFLICT (slug) DO UPDATE
           SET draft = CASE WHEN pages.draft = '{}'::jsonb THEN EXCLUDED.draft ELSE pages.draft END,
               published = CASE WHEN pages.published = '{}'::jsonb THEN EXCLUDED.published ELSE pages.published END`,
        [page.slug, page.title, JSON.stringify(page.published)],
      );
      const savedPage = await query<{ id: string }>("SELECT id FROM pages WHERE slug = $1", [page.slug]);
      const pageId = savedPage.rows[0]!.id;
      for (const [sortOrder, section] of getSeedSections(page.published).entries()) {
        await query(
          `INSERT INTO page_sections (page_id, key, label, draft, published, sort_order)
           VALUES ($1, $2, $3, $4::jsonb, $4::jsonb, $5)
           ON CONFLICT (page_id, key) DO UPDATE
             SET draft = CASE WHEN page_sections.draft = '{}'::jsonb THEN EXCLUDED.draft ELSE page_sections.draft END,
                 published = CASE WHEN page_sections.published = '{}'::jsonb THEN EXCLUDED.published ELSE page_sections.published END,
                 sort_order = CASE WHEN page_sections.sort_order = 0 THEN EXCLUDED.sort_order ELSE page_sections.sort_order END`,
          [pageId, section.key, section.label, JSON.stringify(section.value), sortOrder],
        );
      }
    }
    for (const asset of getSeedMedia()) {
      await query(
        `INSERT INTO media_assets (url, alt_text)
         SELECT $1, $2
          WHERE NOT EXISTS (SELECT 1 FROM media_assets WHERE url = $1)`,
        [asset.url, asset.altText],
      );
    }
    await query(
      `INSERT INTO site_settings (key, value)
       VALUES ('global_site', $1::jsonb)
       ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify({ draft: defaultSiteSettings, published: defaultSiteSettings })],
    );
    await query("INSERT INTO activity_logs (user_id, action, entity_type) VALUES ($1, 'cms.pages.seed', 'pages')", [admin.id]);
    return json({ ok: true, pages: cmsPageSeeds.length });
  }

  if (path === "/sections/reorder" && method === "POST") {
    const body = (await readJson(request)) as { pageId?: string; sectionIds?: unknown } | null;
    if (!body?.pageId || !Array.isArray(body.sectionIds) || body.sectionIds.some((id) => typeof id !== "string")) {
      return error("Page and section order are required");
    }
    const currentSections = await query<{ id: string }>(
      "SELECT id FROM page_sections WHERE page_id = $1",
      [body.pageId],
    );
    const sectionIds = body.sectionIds as string[];
    if (sectionIds.length !== currentSections.rowCount || new Set(sectionIds).size !== sectionIds.length ||
      currentSections.rows.some((section) => !sectionIds.includes(section.id))) {
      return error("Section order must include every section on the selected page");
    }
    await query(
      `UPDATE page_sections AS section
          SET sort_order = ordered.position - 1
         FROM unnest($1::uuid[]) WITH ORDINALITY AS ordered(id, position)
        WHERE section.id = ordered.id AND section.page_id = $2`,
      [sectionIds, body.pageId],
    );
    await query(
      "INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.sections.reorder', 'page', $2)",
      [admin.id, body.pageId],
    );
    return json({ ok: true });
  }

  if (path.startsWith("/sections/") && path.endsWith("/reset") && method === "POST") {
    const sectionId = path.slice("/sections/".length, -"/reset".length);
    const result = await query<{ id: string; key: string; page_slug: string }>(
      `SELECT section.id, section.key, page.slug AS page_slug
         FROM page_sections AS section
         JOIN pages AS page ON page.id = section.page_id
        WHERE section.id = $1`,
      [sectionId],
    );
    const section = result.rows[0];
    if (!section) return error("Could not restore defaults: page section not found", 404);
    const pageSeed = cmsPageSeeds.find((page) => page.slug === section.page_slug);
    const defaultSection = pageSeed && getSeedSections(pageSeed.published).find((item) => item.key === section.key);
    if (!defaultSection) return error("Could not restore defaults: no default content exists for this section", 404);

    await query(
      "UPDATE page_sections SET draft = $1::jsonb, updated_at = NOW() WHERE id = $2",
      [JSON.stringify(defaultSection.value), sectionId],
    );
    await query(
      `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, metadata)
       VALUES ($1, 'cms.section.restore_defaults', 'page_section', $2, $3::jsonb)`,
      [admin.id, sectionId, JSON.stringify({ pageSlug: section.page_slug, key: section.key })],
    );
    return json({ ok: true, draft: defaultSection.value });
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
    const media = await Promise.all(result.rows.map(async (asset: Record<string, unknown>) => ({
      ...asset,
      usage: await mediaUsage(String(asset["url"])),
    })));
    return json(media);
  }

  if (path.startsWith("/media/") && ["PATCH", "PUT", "DELETE"].includes(method)) {
    const mediaId = path.slice("/media/".length);
    const result = await query<{ id: string; url: string; public_id: string | null; alt_text: string }>(
      "SELECT id, url, public_id, alt_text FROM media_assets WHERE id = $1",
      [mediaId],
    );
    const asset = result.rows[0];
    if (!asset) return error("Media asset not found", 404);

    if (method === "PUT") {
      if (!process.env["CLOUDINARY_CLOUD_NAME"] || !process.env["CLOUDINARY_API_KEY"] || !process.env["CLOUDINARY_API_SECRET"]) {
        return error("Cloudinary is not configured", 503);
      }
      const body = await readJson(request) as { dataUrl?: unknown; altText?: unknown } | null;
      if (!body || !isValidCmsImageDataUrl(body.dataUrl)) {
        return error("Choose a valid JPG, PNG, WebP, or SVG image up to 1 MB");
      }
      if (body.altText !== undefined && (typeof body.altText !== "string" || body.altText.length > 500)) {
        return error("Alt text must be a string of 500 characters or fewer");
      }

      cloudinary.config({
        cloud_name: process.env["CLOUDINARY_CLOUD_NAME"],
        api_key: process.env["CLOUDINARY_API_KEY"],
        api_secret: process.env["CLOUDINARY_API_SECRET"],
      });
      const uploaded = await cloudinary.uploader.upload(body.dataUrl, {
        folder: process.env["CLOUDINARY_FOLDER"] || "unique-edtech",
        resource_type: "image",
      });

      let replacementCount = 0;
      let updatedAsset: Record<string, unknown> | undefined;
      try {
        updatedAsset = await transaction(async (client) => {
          const pages = await client.query<{ id: string; draft: unknown; published: unknown }>(
            "SELECT id, draft, published FROM pages",
          );
          for (const page of pages.rows) {
            const draft = replaceExactStrings(page.draft, asset.url, uploaded.secure_url);
            const published = replaceExactStrings(page.published, asset.url, uploaded.secure_url);
            replacementCount += draft.count + published.count;
            if (draft.count || published.count) {
              await client.query(
                "UPDATE pages SET draft = $1::jsonb, published = $2::jsonb, updated_at = NOW() WHERE id = $3",
                [JSON.stringify(draft.value), JSON.stringify(published.value), page.id],
              );
            }
          }

          const sections = await client.query<{ id: string; draft: unknown; published: unknown }>(
            "SELECT id, draft, published FROM page_sections",
          );
          for (const section of sections.rows) {
            const draft = replaceExactStrings(section.draft, asset.url, uploaded.secure_url);
            const published = replaceExactStrings(section.published, asset.url, uploaded.secure_url);
            replacementCount += draft.count + published.count;
            if (draft.count || published.count) {
              await client.query(
                "UPDATE page_sections SET draft = $1::jsonb, published = $2::jsonb, updated_at = NOW() WHERE id = $3",
                [JSON.stringify(draft.value), JSON.stringify(published.value), section.id],
              );
            }
          }

          const settings = await client.query<{ key: string; value: unknown }>(
            "SELECT key, value FROM site_settings",
          );
          for (const setting of settings.rows) {
            const updated = replaceExactStrings(setting.value, asset.url, uploaded.secure_url);
            replacementCount += updated.count;
            if (updated.count) {
              await client.query(
                "UPDATE site_settings SET value = $1::jsonb, updated_at = NOW() WHERE key = $2",
                [JSON.stringify(updated.value), setting.key],
              );
            }
          }

          const updated = await client.query<Record<string, unknown>>(
            `UPDATE media_assets
                SET url = $1, public_id = $2, alt_text = $3, width = $4, height = $5,
                    bytes = $6, format = $7, updated_at = NOW()
              WHERE id = $8
              RETURNING *`,
            [
              uploaded.secure_url,
              uploaded.public_id,
              typeof body.altText === "string" ? body.altText : asset.alt_text,
              uploaded.width ?? null,
              uploaded.height ?? null,
              uploaded.bytes ?? null,
              uploaded.format ?? null,
              mediaId,
            ],
          );
          await client.query(
            `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, metadata)
             VALUES ($1, 'cms.media.replace', 'media', $2, $3::jsonb)`,
            [admin.id, mediaId, JSON.stringify({ referencesUpdated: replacementCount })],
          );
          if (!updated.rows[0]) throw new Error("Media asset disappeared during replacement.");
          return updated.rows[0];
        });
      } catch (error) {
        try {
          await cloudinary.uploader.destroy(uploaded.public_id, { resource_type: "image" });
        } catch (cleanupError) {
          console.error("Could not clean up an unreferenced replacement image.", cleanupError);
        }
        throw error;
      }

      let cleanupWarning = false;
      if (asset.public_id && asset.public_id !== uploaded.public_id) {
        try {
          const deleted = await cloudinary.uploader.destroy(asset.public_id, { resource_type: "image" });
          cleanupWarning = deleted.result !== "ok" && deleted.result !== "not found";
        } catch (cleanupError) {
          console.error("Could not delete the previous Cloudinary image after replacement.", cleanupError);
          cleanupWarning = true;
        }
      }
      return json({ asset: updatedAsset, referencesUpdated: replacementCount, cleanupWarning });
    }

    if (method === "PATCH") {
      const body = (await readJson(request)) as { altText?: unknown } | null;
      if (!body || typeof body.altText !== "string" || body.altText.length > 500) {
        return error("Alt text must be a string of 500 characters or fewer");
      }
      const updated = await query(
        "UPDATE media_assets SET alt_text = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
        [body.altText, mediaId],
      );
      await query(
        "INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.media.update', 'media', $2)",
        [admin.id, mediaId],
      );
      return json(updated.rows[0]);
    }

    const usage = await mediaUsage(asset.url);
    if (usage.length) return error(`This image is still used by: ${usage.slice(0, 5).join("; ")}`, 409);
    if (asset.public_id) {
      if (!process.env["CLOUDINARY_CLOUD_NAME"] || !process.env["CLOUDINARY_API_KEY"] || !process.env["CLOUDINARY_API_SECRET"]) {
        return error("Cloudinary must be configured before this image can be deleted safely", 503);
      }
      cloudinary.config({
        cloud_name: process.env["CLOUDINARY_CLOUD_NAME"],
        api_key: process.env["CLOUDINARY_API_KEY"],
        api_secret: process.env["CLOUDINARY_API_SECRET"],
      });
      const deleted = await cloudinary.uploader.destroy(asset.public_id, { resource_type: "image" });
      if (deleted.result !== "ok" && deleted.result !== "not found") {
        return error("Cloudinary did not confirm image deletion", 502);
      }
    }
    await query("DELETE FROM media_assets WHERE id = $1", [mediaId]);
    await query(
      "INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.media.delete', 'media', $2)",
      [admin.id, mediaId],
    );
    return json({ ok: true });
  }

  if (path === "/media/upload" && method === "POST") {
    if (!process.env["CLOUDINARY_CLOUD_NAME"] || !process.env["CLOUDINARY_API_KEY"] || !process.env["CLOUDINARY_API_SECRET"]) {
      return error("Cloudinary is not configured", 503);
    }
    const body = (await readJson(request)) as { dataUrl?: unknown; altText?: string } | null;
    if (!body || !isValidCmsImageDataUrl(body.dataUrl)) {
      return error("Choose a valid JPG, PNG, WebP, or SVG image up to 1 MB");
    }
    cloudinary.config({
      cloud_name: process.env["CLOUDINARY_CLOUD_NAME"],
      api_key: process.env["CLOUDINARY_API_KEY"],
      api_secret: process.env["CLOUDINARY_API_SECRET"],
    });
    const uploaded = await cloudinary.uploader.upload(body.dataUrl, {
      folder: process.env["CLOUDINARY_FOLDER"] || "unique-edtech",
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
    const standardContentSections = await query("SELECT COUNT(*)::int AS count FROM page_sections WHERE key = 'standardContent'");
    const media = await query("SELECT COUNT(*)::int AS count FROM media_assets");
    const announcements = await query("SELECT COUNT(*)::int AS count FROM announcements");
    const enquiries = await query("SELECT COUNT(*)::int AS count FROM contact_submissions");
    const cards = await query(
      `SELECT COALESCE(SUM(
         CASE WHEN jsonb_typeof(published->'cards') = 'array' THEN jsonb_array_length(published->'cards') ELSE 0 END
         + CASE WHEN jsonb_typeof(published #> '{learningJourney,courses}') = 'array' THEN jsonb_array_length(published #> '{learningJourney,courses}') ELSE 0 END
         + CASE WHEN jsonb_typeof(published #> '{values,cards}') = 'array' THEN jsonb_array_length(published #> '{values,cards}') ELSE 0 END
         + CASE WHEN jsonb_typeof(published #> '{it_courses,courses}') = 'array' THEN jsonb_array_length(published #> '{it_courses,courses}') ELSE 0 END
       ), 0)::int AS count FROM pages`,
    );
    const courses = await query(
      `SELECT COALESCE(SUM(
         CASE WHEN jsonb_typeof(published #> '{courseCatalog,academicLevels}') = 'array' THEN jsonb_array_length(published #> '{courseCatalog,academicLevels}') ELSE 0 END
         + CASE WHEN jsonb_typeof(published #> '{courseCatalog,technologyPrograms}') = 'array' THEN jsonb_array_length(published #> '{courseCatalog,technologyPrograms}') ELSE 0 END
         + CASE WHEN jsonb_typeof(published #> '{it_courses,courses}') = 'array' THEN jsonb_array_length(published #> '{it_courses,courses}') ELSE 0 END
       ), 0)::int AS count FROM pages`,
    );
    const activity = await query("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 10");
    return json({
      counts: {
        pages: pages.rows[0]?.["count"] ?? 0,
        sections: sections.rows[0]?.["count"] ?? 0,
        standardContentSections: standardContentSections.rows[0]?.["count"] ?? 0,
        expectedStandardContentSections: cmsPageSeeds.filter((page) => page.published["standardContent"] !== undefined).length,
        media: media.rows[0]?.["count"] ?? 0,
        announcements: announcements.rows[0]?.["count"] ?? 0,
        enquiries: enquiries.rows[0]?.["count"] ?? 0,
        cards: cards.rows[0]?.["count"] ?? 0,
        courses: courses.rows[0]?.["count"] ?? 0,
        expectedPages: cmsPageSeeds.length,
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
    const announcement = result.rows[0];
    if (!announcement) return error("Announcement could not be saved", 500);
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.announcement.save', 'announcement', $2)", [admin.id, announcement["id"]]);
    return json(announcement, 201);
  }

  if (path.startsWith("/announcements/") && ["PATCH", "DELETE"].includes(method)) {
    const announcementId = path.slice("/announcements/".length);
    if (method === "DELETE") {
      const deleted = await query(
        "DELETE FROM announcements WHERE id = $1 RETURNING id",
        [announcementId],
      );
      if (!deleted.rows[0]) return error("Announcement not found", 404);
      await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.announcement.delete', 'announcement', $2)", [admin.id, announcementId]);
      return json({ ok: true });
    }
    const body = (await readJson(request)) as { title?: string; body?: string; status?: string } | null;
    if (!body?.title) return error("Announcement title is required");
    const updated = await query(
      `UPDATE announcements
          SET title = $1, body = $2, status = $3, updated_at = NOW()
        WHERE id = $4
        RETURNING *`,
      [
        String(body.title).trim().slice(0, 200),
        String(body.body ?? "").slice(0, 5000),
        body.status === "published" ? "published" : "draft",
        announcementId,
      ],
    );
    if (!updated.rows[0]) return error("Announcement not found", 404);
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.announcement.update', 'announcement', $2)", [admin.id, announcementId]);
    return json(updated.rows[0]);
  }

  if (path === "/settings" && method === "GET") {
    const result = await query("SELECT key, value, updated_at FROM site_settings ORDER BY key");
    return json(result.rows);
  }

  if (path === "/settings" && method === "PUT") {
    const body = (await readJson(request)) as { key?: string; value?: unknown; publish?: boolean } | null;
    if (!body?.key || typeof body.value !== "object") return error("Setting key and value are required");
    const current = await query<{ value: Record<string, unknown> }>(
      "SELECT value FROM site_settings WHERE key = $1",
      [String(body.key).slice(0, 100)],
    );
    const currentValue = current.rows[0]?.value;
    const publishedValue = currentValue?.["published"] && typeof currentValue["published"] === "object"
      ? currentValue["published"]
      : currentValue ?? {};
    const value = {
      draft: body.value,
      published: body.publish === true ? body.value : publishedValue,
    };
    await query(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [String(body.key).slice(0, 100), JSON.stringify(value)],
    );
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, 'setting', $3)", [admin.id, body.publish ? "cms.settings.publish" : "cms.settings.save_draft", body.key]);
    return json({ ok: true });
  }

  if (path === "/news" && method === "GET") {
    const result = await query(
      `SELECT id, slug, title, excerpt, content, category, cover_image, images, published_at, status, featured, sort_order, created_at, updated_at
         FROM news_articles
        ORDER BY sort_order ASC, published_at DESC, created_at DESC`,
    );
    return json(result.rows);
  }

  if (path === "/news" && method === "POST") {
    const body = (await readJson(request)) as Record<string, unknown> | null;
    const title = String(body?.["title"] ?? "").trim();
    if (!title) return error("News title is required.");
    const baseSlug = String(body?.["slug"] ?? title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || `news-${Date.now()}`;
    const existing = await query("SELECT id FROM news_articles WHERE slug = $1", [baseSlug]);
    const slug = existing.rows.length > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
    const result = await query(
      `INSERT INTO news_articles (slug, title, excerpt, content, category, cover_image, images, published_at, status, featured, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, COALESCE($8::timestamptz, NOW()), $9, $10, $11)
       RETURNING *`,
      [
        slug,
        title.slice(0, 200),
        String(body?.["excerpt"] ?? "").trim().slice(0, 600),
        String(body?.["content"] ?? "").trim(),
        String(body?.["category"] ?? "School News").trim().slice(0, 80),
        String(body?.["cover_image"] ?? "").trim(),
        JSON.stringify(Array.isArray(body?.["images"]) ? body["images"] : []),
        body?.["published_at"] ? String(body["published_at"]) : null,
        body?.["status"] === "published" ? "published" : "draft",
        Boolean(body?.["featured"]),
        Number.isFinite(Number(body?.["sort_order"])) ? Number(body?.["sort_order"]) : 0,
      ],
    );
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.news.create', 'news', $2)", [admin.id, result.rows[0]?.["id"]]);
    return json(result.rows[0], 201);
  }

  if (path.startsWith("/news/") && method === "PATCH") {
    const newsId = path.replace("/news/", "");
    const body = (await readJson(request)) as Record<string, unknown> | null;
    if (!body) return error("Invalid news payload.");
    const updated = await query(
      `UPDATE news_articles
          SET title = COALESCE($1, title),
              excerpt = COALESCE($2, excerpt),
              content = COALESCE($3, content),
              category = COALESCE($4, category),
              cover_image = COALESCE($5, cover_image),
              images = COALESCE($6::jsonb, images),
              published_at = COALESCE($7::timestamptz, published_at),
              status = COALESCE($8, status),
              featured = COALESCE($9, featured),
              sort_order = COALESCE($10, sort_order),
              updated_at = NOW()
        WHERE id = $11
        RETURNING *`,
      [
        body["title"] !== undefined ? String(body["title"]).trim().slice(0, 200) : null,
        body["excerpt"] !== undefined ? String(body["excerpt"]).trim().slice(0, 600) : null,
        body["content"] !== undefined ? String(body["content"]).trim() : null,
        body["category"] !== undefined ? String(body["category"]).trim().slice(0, 80) : null,
        body["cover_image"] !== undefined ? String(body["cover_image"]).trim() : null,
        body["images"] !== undefined ? JSON.stringify(Array.isArray(body["images"]) ? body["images"] : []) : null,
        body["published_at"] ? String(body["published_at"]) : null,
        body["status"] === "published" || body["status"] === "draft" ? body["status"] : null,
        body["featured"] !== undefined ? Boolean(body["featured"]) : null,
        body["sort_order"] !== undefined && Number.isFinite(Number(body["sort_order"])) ? Number(body["sort_order"]) : null,
        newsId,
      ],
    );
    if (!updated.rows[0]) return error("News article not found", 404);
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.news.update', 'news', $2)", [admin.id, newsId]);
    return json(updated.rows[0]);
  }

  if (path.startsWith("/news/") && method === "DELETE") {
    const newsId = path.replace("/news/", "");
    await query("DELETE FROM news_articles WHERE id = $1", [newsId]);
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.news.delete', 'news', $2)", [admin.id, newsId]);
    return json({ ok: true });
  }

  if (path === "/gallery" && method === "GET") {
    const result = await query(
      `SELECT id, title, description, category, image_url, alt_text, status, sort_order, created_at, updated_at
         FROM gallery_items
        ORDER BY sort_order ASC, created_at DESC`,
    );
    return json(result.rows);
  }

  if (path === "/gallery" && method === "POST") {
    const body = (await readJson(request)) as Record<string, unknown> | Array<Record<string, unknown>> | null;
    const items = Array.isArray(body) ? body : body ? [body] : [];
    if (items.length === 0) return error("At least one gallery item is required.");
    const inserted = [];
    for (const item of items) {
      const imageUrl = String(item["image_url"] ?? "").trim();
      if (!imageUrl) continue;
      const res = await query(
        `INSERT INTO gallery_items (title, description, category, image_url, alt_text, status, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          String(item["title"] ?? "").trim().slice(0, 160),
          String(item["description"] ?? "").trim().slice(0, 500),
          String(item["category"] ?? "School Events").trim().slice(0, 80),
          imageUrl,
          String(item["alt_text"] ?? item["title"] ?? "School gallery image").trim().slice(0, 200),
          item["status"] === "hidden" ? "hidden" : "published",
          Number.isFinite(Number(item["sort_order"])) ? Number(item["sort_order"]) : 0,
        ],
      );
      if (res.rows[0]) inserted.push(res.rows[0]);
    }
    if (inserted.length === 0) return error("Valid image_url is required.");
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.gallery.create', 'gallery', $2)", [admin.id, inserted[0]?.["id"]]);
    return json(Array.isArray(body) ? inserted : inserted[0], 201);
  }

  if (path === "/gallery/reorder" && method === "POST") {
    const body = (await readJson(request)) as { ids?: string[] } | null;
    const ids = Array.isArray(body?.ids) ? body.ids : [];
    for (let i = 0; i < ids.length; i += 1) {
      await query("UPDATE gallery_items SET sort_order = $1, updated_at = NOW() WHERE id = $2", [i, ids[i]]);
    }
    return json({ ok: true });
  }

  if (path.startsWith("/gallery/") && method === "PATCH") {
    const itemId = path.replace("/gallery/", "");
    const body = (await readJson(request)) as Record<string, unknown> | null;
    if (!body) return error("Invalid gallery payload.");
    const updated = await query(
      `UPDATE gallery_items
          SET title = COALESCE($1, title),
              description = COALESCE($2, description),
              category = COALESCE($3, category),
              image_url = COALESCE($4, image_url),
              alt_text = COALESCE($5, alt_text),
              status = COALESCE($6, status),
              sort_order = COALESCE($7, sort_order),
              updated_at = NOW()
        WHERE id = $8
        RETURNING *`,
      [
        body["title"] !== undefined ? String(body["title"]).trim().slice(0, 160) : null,
        body["description"] !== undefined ? String(body["description"]).trim().slice(0, 500) : null,
        body["category"] !== undefined ? String(body["category"]).trim().slice(0, 80) : null,
        body["image_url"] !== undefined ? String(body["image_url"]).trim() : null,
        body["alt_text"] !== undefined ? String(body["alt_text"]).trim().slice(0, 200) : null,
        body["status"] === "published" || body["status"] === "hidden" ? body["status"] : null,
        body["sort_order"] !== undefined && Number.isFinite(Number(body["sort_order"])) ? Number(body["sort_order"]) : null,
        itemId,
      ],
    );
    if (!updated.rows[0]) return error("Gallery item not found", 404);
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.gallery.update', 'gallery', $2)", [admin.id, itemId]);
    return json(updated.rows[0]);
  }

  if (path.startsWith("/gallery/") && method === "DELETE") {
    const itemId = path.replace("/gallery/", "");
    await query("DELETE FROM gallery_items WHERE id = $1", [itemId]);
    await query("INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, 'cms.gallery.delete', 'gallery', $2)", [admin.id, itemId]);
    return json({ ok: true });
  }

  return error("Unknown CMS API route", 404);
}
