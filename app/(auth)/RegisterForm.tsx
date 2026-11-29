"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "./actions";
import type { AuthState } from "./types";
import { ui } from "./ui";

export default function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(registerAction, {});
  const q = next === "/home" ? "" : `?next=${encodeURIComponent(next)}`;

  return (
    <form action={action} className={ui.form} noValidate>
      <input type="hidden" name="next" value={next} />
      <p className={ui.eyebrow}>Get started!</p>
      <h1 className={ui.title}>Create your account</h1>
      <p className={ui.sub}>Join Duality and start your adventure.</p>

      {state.error && (
        <p className={ui.error} role="alert">
          {state.error}
        </p>
      )}

      <label className={ui.label} htmlFor="name">Username</label>
      <input
        id="name" name="name" type="text" autoComplete="username"
        placeholder="Enter your username" className={ui.input}
        defaultValue={state.name} required
      />

      <label className={ui.label} htmlFor="email">Email Address</label>
      <input
        id="email" name="email" type="email" autoComplete="email"
        placeholder="Enter your email" className={ui.input}
        defaultValue={state.email} required
      />

      <label className={ui.label} htmlFor="password">Password</label>
      <input
        id="password" name="password" type="password" autoComplete="new-password"
        placeholder="Create a password (min. 6 characters)" className={ui.input} required
      />

      <label className={ui.label} htmlFor="confirm">Confirm Password</label>
      <input
        id="confirm" name="confirm" type="password" autoComplete="new-password"
        placeholder="Confirm your password" className={ui.input} required
      />

      <button type="submit" className={ui.button} disabled={pending}>
        {pending ? "Processing…" : "Create Account"}
      </button>

      <p className={ui.alt}>
        Already have an account? <Link href={`/login${q}`} className={ui.altLink}>Login</Link>
      </p>
    </form>
  );
}
