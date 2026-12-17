import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { query } from "./cms-db";

export const SESSION_COOKIE = "unique_cms_session";

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getCookie(request: Request, name: string) {
  const cookie = request.headers.get("cookie") ?? "";
  return cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
}

export async function requireAdmin(request: Request) {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const result = await query<{ id: string; email: string; name: string; role: string }>(
    `SELECT u.id, u.email, u.name, u.role
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > NOW()
         AND u.role = 'admin'
         AND u.id = (
           SELECT id FROM admin_users
            WHERE role = 'admin'
            ORDER BY created_at, id
            LIMIT 1
         )
      LIMIT 1`,
    [hashToken(token)],
  );
  return result.rows[0] ?? null;
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await query(
    `INSERT INTO admin_sessions (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '12 hours')`,
    [userId, hashToken(token)],
  );
  return token;
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export function sessionCookie(token: string) {
  const secure = process.env["VERCEL"] === "1" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200${secure}`;
}
