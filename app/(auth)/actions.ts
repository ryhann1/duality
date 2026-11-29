"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "../../lib/prisma";
import { createSession, destroySession, safeNext } from "../../lib/session";
import type { AuthState } from "./types";

/** Where admins land after login (when there is no ?next=). Adjust to your admin dashboard route. */
const ADMIN_HOME = "/admin";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const rawNext = String(formData.get("next") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password.", email };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const ok = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !ok) {
    return { error: "Incorrect email or password.", email };
  }

  await createSession(user.id);

  const isAdmin = String(user.role).toLowerCase() === "admin";
  const hasNext = rawNext !== "" && rawNext !== "/home";
  redirect(isAdmin && !hasNext ? ADMIN_HOME : safeNext(rawNext));
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim(); // saved in the existing `name` column
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));

  const keep = { name, email };
  if (name.length < 3) return { error: "Username must be at least 3 characters.", ...keep };
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", ...keep };
  if (password.length < 6) return { error: "Password must be at least 6 characters.", ...keep };
  if (password !== confirm) return { error: "Passwords do not match.", ...keep };

  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return { error: "This email is already registered. Please log in.", ...keep };

  const hash = await bcrypt.hash(password, 10);

  let userId: number;
  try {
    // role is not set: the schema default (USER) applies. Admins cannot self-register.
    const created = await prisma.user.create({
      data: { name, email, password: hash },
      select: { id: true },
    });
    userId = created.id;
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") {
      return { error: "This email is already registered. Please log in.", ...keep };
    }
    throw e;
  }

  await createSession(userId);
  redirect(next);
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
