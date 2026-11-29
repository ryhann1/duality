"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "./actions";
import type { AuthState } from "./types";
import { ui } from "./ui";

export default function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(loginAction, {});
  const q = next === "/home" ? "" : `?next=${encodeURIComponent(next)}`;

  return (
    <form action={action} className={ui.form} noValidate>
      <input type="hidden" name="next" value={next} />
      <p className={ui.eyebrow}>Welcome back!</p>
      <h1 className={ui.title}>Login to your account</h1>
      <p className={ui.sub}>Welcome back! Please enter your details.</p>

      {state.error && (
        <p className={ui.error} role="alert">
          {state.error}
        </p>
      )}

      <label className={ui.label} htmlFor="email">Email Address</label>
      <input
        id="email" name="email" type="email" autoComplete="email"
        placeholder="Enter your email" className={ui.input}
        defaultValue={state.email} required
      />

      <label className={ui.label} htmlFor="password">Password</label>
      <input
        id="password" name="password" type="password" autoComplete="current-password"
        placeholder="Enter your password" className={ui.input} required
      />

      <button type="submit" className={ui.button} disabled={pending}>
        {pending ? "Processing…" : "Login"}
      </button>

      <p className={ui.alt}>
        Don&apos;t have an account? <Link href={`/register${q}`} className={ui.altLink}>Sign up</Link>
      </p>
    </form>
  );
}
