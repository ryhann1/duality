import { Suspense } from "react";
import Link from "next/link";
import { Syne } from "next/font/google";
import Brand from "../components/Brand";
import { getSessionUser } from "../lib/session";
import { logoutAction } from "./(auth)/actions";

const display = Syne({ subsets: ["latin"], weight: "800" });

export const metadata = { title: "Duality — Latest Game Releases" };

const ghost =
  "inline-flex h-10 items-center rounded-[10px] border border-white/15 bg-white/5 px-[18px] text-sm font-semibold text-white transition hover:border-white/30";
const solid =
  "inline-flex h-10 cursor-pointer items-center rounded-[10px] bg-brand px-[18px] text-sm font-semibold text-white transition hover:brightness-110";

async function NavActions() {
  const user = await getSessionUser();

  if (user) {
    return (
      <div className="flex min-w-[150px] items-center justify-end gap-2.5">
        <Link href="/home" className={ghost}>Home</Link>
        <form action={logoutAction}>
          <button type="submit" className={solid}>Logout</button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex min-w-[150px] items-center justify-end gap-2.5">
      <Link href="/login" className={ghost}>Login</Link>
      <Link href="/register" className={solid}>Register</Link>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-black text-white">
      <header className="relative z-10 flex h-[78px] items-center justify-between border-b border-white/10 px-4 sm:px-8 lg:px-24">
        <Brand className="inline-flex items-center gap-2.5 text-xl font-bold" />
        <Suspense fallback={<div className="min-w-[150px]" aria-hidden="true" />}>
          <NavActions />
        </Suspense>
      </header>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[70px] h-[760px] w-[min(1000px,130vw)] -translate-x-1/2"
        style={{ background: "radial-gradient(closest-side, rgba(47,107,255,0.24), transparent)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[78px]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at 50% 30%, #000 0%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 30%, #000 0%, transparent 70%)",
        }}
      />

      <main className="relative z-10 flex flex-col items-center px-5 pb-24 pt-14 text-center sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/10 px-[18px] py-2 text-[0.82rem] text-[#7da2ff]">
          <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
          Latest game releases
        </p>

        <h1
          className={`${display.className} mt-10 flex flex-col font-extrabold leading-none tracking-tight`}
          style={{ fontSize: "clamp(2.6rem, 9.5vw, 7rem)" }}
        >
          <span className="text-[#6f98ff]">Discover</span>
          <span className="text-[#6f98ff]">New Game</span>
          <span className="text-[#ececee]">Releases.</span>
        </h1>

        <p className="mt-8 max-w-xl text-base leading-relaxed text-white/60 sm:text-lg">
          Search games, read the details, and open them straight on itch.io.
          <br />
          Sign up free to save games to your collection.
        </p>

        <Link
          href="/home"
          className="mt-10 inline-flex h-14 items-center gap-2.5 rounded-xl bg-brand px-8 text-base font-bold text-white shadow-[0_10px_36px_rgba(47,107,255,0.4)] transition hover:brightness-110"
        >
          Get Started
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </main>
    </div>
  );
}
