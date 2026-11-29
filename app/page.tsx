import { Suspense } from "react";
import Link from "next/link";
import Brand from "../components/Brand";
import { display } from "../lib/fonts";
import { getSessionUser } from "../lib/session";
import { logoutAction } from "./(auth)/actions";

export const metadata = { title: "Duality — Latest Game Releases" };

// Animasi halus. Otomatis mati untuk pengguna yang mengaktifkan "reduce motion".
const ANIMATIONS = `
@keyframes dq-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes dq-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes dq-breathe { 0%, 100% { opacity: .7; transform: scale(1); } 50% { opacity: 1; transform: scale(1.07); } }
@keyframes dq-pulse { 0% { box-shadow: 0 0 0 0 rgba(47,107,255,.55); } 70%, 100% { box-shadow: 0 0 0 8px rgba(47,107,255,0); } }
@keyframes dq-drift { from { background-position: 0 0; } to { background-position: 64px 64px; } }
.dq-rise { animation: dq-rise .8s cubic-bezier(.2,.7,.2,1) both; animation-delay: var(--d, 0s); }
.dq-fade { animation: dq-fade .9s ease-out both; }
.dq-glow { animation: dq-breathe 9s ease-in-out infinite; }
.dq-dot { animation: dq-pulse 2.4s ease-out infinite; }
.dq-grid { animation: dq-drift 50s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .dq-rise, .dq-fade, .dq-glow, .dq-dot, .dq-grid { animation: none; }
}
`;

const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

const ghost =
  "inline-flex h-9 items-center rounded-[10px] border border-white/15 bg-white/5 px-4 text-sm font-semibold text-white transition hover:border-white/30";
const solid =
  "inline-flex h-9 cursor-pointer items-center rounded-[10px] bg-brand px-4 text-sm font-semibold text-white transition hover:brightness-110";

async function NavActions() {
  const user = await getSessionUser();

  if (user) {
    return (
      <div className="flex min-w-[150px] items-center justify-end gap-2">
        <Link href="/home" className={ghost}>Home</Link>
        <form action={logoutAction}>
          <button type="submit" className={solid}>Logout</button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex min-w-[150px] items-center justify-end gap-2">
      <Link href="/login" className={ghost}>Login</Link>
      <Link href="/register" className={solid}>Register</Link>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-black text-white">
      <style>{ANIMATIONS}</style>

      <header className="dq-fade relative z-10 flex h-[68px] items-center justify-between border-b border-white/10 px-4 sm:px-8 lg:px-24">
        <Brand className="inline-flex items-center gap-2.5 text-lg" size={28} />
        <Suspense fallback={<div className="min-w-[150px]" aria-hidden="true" />}>
          <NavActions />
        </Suspense>
      </header>

      {/* glow biru yang "bernapas" pelan */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[60px] flex justify-center">
        <div
          className="dq-glow h-[640px] w-[min(900px,130vw)]"
          style={{ background: "radial-gradient(closest-side, rgba(47,107,255,0.24), transparent)" }}
        />
      </div>

      {/* grid tipis yang bergeser sangat lambat */}
      <div
        aria-hidden="true"
        className="dq-grid pointer-events-none absolute inset-x-0 bottom-0 top-[68px]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at 50% 30%, #000 0%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 30%, #000 0%, transparent 70%)",
        }}
      />

      <main className="relative z-10 flex flex-col items-center px-5 pb-20 pt-12 text-center sm:pt-16">
        <p
          className="dq-rise inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/10 px-4 py-1.5 text-[0.8rem] text-[#7da2ff]"
          style={delay(0.05)}
        >
          <span className="dq-dot size-2 rounded-full bg-brand" aria-hidden="true" />
          Latest game releases
        </p>

        <h1
          className={`${display.className} mt-8 flex flex-col font-extrabold leading-[1.02] tracking-tight`}
          style={{ fontSize: "clamp(2.1rem, 6.4vw, 4.6rem)" }}
        >
          <span className="dq-rise text-[#6f98ff]" style={delay(0.12)}>Discover</span>
          <span className="dq-rise text-[#6f98ff]" style={delay(0.22)}>New Game</span>
          <span className="dq-rise text-[#ececee]" style={delay(0.32)}>Releases.</span>
        </h1>

        <p className="dq-rise mt-6 max-w-xl text-base leading-relaxed text-white/60" style={delay(0.45)}>
          Search games, read the details, and open them straight on itch.io.
          <br />
          Sign up free to save games to your collection.
        </p>

        <Link
          href="/home"
          style={delay(0.58)}
          className="dq-rise group mt-9 inline-flex h-12 items-center gap-2.5 rounded-xl bg-brand px-7 text-[0.95rem] font-bold text-white shadow-[0_10px_32px_rgba(47,107,255,0.4)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110"
        >
          Get Started
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
               className="transition-transform duration-200 group-hover:translate-x-1">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </main>
    </div>
  );
}
