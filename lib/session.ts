import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

const COOKIE = "duality_session";
const DAY = 60 * 60 * 24;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET belum di-set di environment.");
  }
  return "dev-only-secret-ganti-di-env"; // hanya untuk development
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

/** Buat cookie sesi bertanda tangan, berlaku 7 hari. */
export async function createSession(userId: number) {
  const ttl = 7 * DAY;
  const exp = Math.floor(Date.now() / 1000) + ttl;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ttl,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** ID user dari cookie sesi (null kalau guest / sesi tidak valid). */
export async function getSessionUserId(): Promise<number | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(payload));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  // cacheComponents: the current time may only be read at request time, never while prerendering.
  // (Keep this OUTSIDE the try/catch below, otherwise the catch would swallow it.)
  await connection();

  try {
    const { uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof uid !== "number" || typeof exp !== "number") return null;
    if (exp < Date.now() / 1000) return null;
    return uid;
  } catch {
    return null;
  }
}

/** User yang sedang login, atau null kalau guest. */
export async function getSessionUser() {
  const id = await getSessionUserId();
  if (id === null) return null;
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true },
  });
}

/** Pakai di server action / halaman yang wajib login. Guest -> diarahkan ke /login. */
export async function requireUser(next?: string) {
  const user = await getSessionUser();
  if (!user) {
    redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  }
  return user;
}

/** Cegah open-redirect: hanya path internal. */
export function safeNext(n?: string | null): string {
  if (n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\")) return n;
  return "/home";
}