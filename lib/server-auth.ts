import { pbkdf2Sync, randomBytes, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/server-db";
import type { PublicUser, User, UserRole } from "@/lib/types";

export const SESSION_COOKIE = "odw_session";
const SESSION_DAYS = 30;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@osaka-work.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123456";

export function publicUser(user: User): PublicUser {
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Sync(password, salt, 100000, 32, "sha256").toString("hex");
  return `pbkdf2$100000$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [scheme, iterations, salt, hash] = storedHash.split("$");
  if (scheme !== "pbkdf2" || !iterations || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = pbkdf2Sync(password, salt, Number(iterations), expected.length, "sha256");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function ensureDefaultAdmin() {
  const db = await readDb();
  if (db.users.some((user) => user.email.toLowerCase() === ADMIN_EMAIL)) return;
  await writeDb({
    ...db,
    users: [
      {
        id: crypto.randomUUID(),
        name: "管理员",
        email: ADMIN_EMAIL,
        passwordHash: hashPassword(ADMIN_PASSWORD),
        role: "admin",
        createdAt: new Date().toISOString()
      },
      ...db.users
    ]
  });
}

export async function createUser(input: { name: string; email: string; password: string; role: UserRole }) {
  await ensureDefaultAdmin();
  const db = await readDb();
  const email = input.email.trim().toLowerCase();
  if (db.users.some((user) => user.email.toLowerCase() === email)) {
    throw new Error("EMAIL_EXISTS");
  }
  const role = input.role === "employer" ? "employer" : "worker";
  const user: User = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email,
    passwordHash: hashPassword(input.password),
    role,
    createdAt: new Date().toISOString()
  };
  await writeDb({ ...db, users: [user, ...db.users] });
  return user;
}

export async function createSession(userId: string) {
  const db = await readDb();
  const session = {
    id: crypto.randomUUID(),
    userId,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString()
  };
  await writeDb({ ...db, sessions: [session, ...db.sessions] });
  return session;
}

export function setSessionCookie(response: NextResponse, sessionId: string) {
  response.cookies.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  });
}

export async function getCurrentUser(request: NextRequest) {
  await ensureDefaultAdmin();
  const sessionId = request.cookies.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;
  const db = await readDb();
  const session = db.sessions.find((item) => item.id === sessionId);
  if (!session || new Date(session.expiresAt).getTime() < Date.now()) return null;
  const user = db.users.find((item) => item.id === session.userId);
  return user ?? null;
}

export async function requireUser(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin(request: NextRequest) {
  const user = await requireUser(request);
  if (user.role !== "admin") throw new Error("FORBIDDEN");
  return user;
}
