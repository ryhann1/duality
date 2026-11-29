"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import LogoMark from "./Logo";
import SearchBox from "./SearchBox";
import NotificationBell from "./NotificationBell";
import GamePanel, { type PanelTab } from "./GamePanel";
import { BookmarkIcon, CollectionIcon } from "./icons";
import { logoutAction } from "@/app/(auth)/actions";
import type { GameCard, NotifItem } from "./types";

type Props = {
  userName: string;
  isGuest: boolean;
  isAdmin?: boolean;
  hasNew: boolean;
  notifItems: NotifItem[];
  saved: GameCard[];
  collection: GameCard[];
  children: React.ReactNode;
};

export default function AppShell({ userName, isGuest, isAdmin, hasNew, notifItems, saved, collection, children }: Props) {
  const [tab, setTab] = useState<PanelTab | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const toggle = (t: PanelTab) => {
    // Guest tidak boleh membuka Simpan / Koleksi -> arahkan ke login
    if (isGuest) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setTab((cur) => (cur === t ? null : t));
  };

  const navBtn = (t: PanelTab, label: string, icon: React.ReactNode, className: string) => (
    <button
      type="button"
      onClick={() => toggle(t)}
      aria-label={label}
      title={label}
      aria-pressed={tab === t}
      className={`${className} border ${
        tab === t
          ? "border-[#2f6bff] bg-[#1a2a63] text-white"
          : "border-white/15 bg-white/5 text-white/70 hover:border-white/30 hover:text-white"
      }`}
    >
      {icon}
    </button>
  );

  return (
    <div className="flex h-dvh flex-col bg-black text-white">
      {/* NAVBAR */}
      <header className="flex h-[60px] shrink-0 items-center gap-3 px-3 md:px-4">
        <div className="flex items-center gap-3 md:w-[240px]">
          <span className="hidden gap-1 px-2 md:flex" aria-hidden="true">
            <i className="size-1.5 rounded-full bg-white/70" />
            <i className="size-1.5 rounded-full bg-white/70" />
            <i className="size-1.5 rounded-full bg-white/70" />
          </span>
          <Link href="/home" aria-label="Duality" className="grid size-10 place-items-center rounded-full bg-[#14141c]">
            <LogoMark size={26} />
          </Link>
        </div>

        <div className="flex flex-1 justify-center">
          <Suspense fallback={null}>
            <SearchBox />
          </Suspense>
        </div>

        <div className="flex items-center justify-end gap-1 md:w-[240px] md:gap-2">
          <NotificationBell hasNew={hasNew} items={notifItems} />
          {isGuest ? (
            <>
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-full border border-white/20 px-4 text-sm font-semibold text-white transition hover:border-white/40"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="hidden h-10 items-center rounded-full bg-[#2f6bff] px-4 text-sm font-semibold text-white transition hover:brightness-110 sm:inline-flex"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden h-10 items-center rounded-full border border-white/20 px-4 text-sm font-semibold text-white transition hover:border-white/40 sm:inline-flex"
                >
                  Admin
                </Link>
              )}
              <div
                title={userName}
                className="grid size-10 place-items-center rounded-full bg-[#2f6bff] text-sm font-bold ring-2 ring-white"
              >
                {userName.slice(0, 1).toUpperCase()}
              </div>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="h-10 rounded-full px-3 text-sm font-semibold text-white/70 transition hover:text-white"
                >
                  Logout
                </button>
              </form>
            </>
          )}
        </div>
      </header>

      {/* BODY */}
      <div className="flex min-h-0 flex-1 gap-2 px-2 pb-16 md:pb-2">
        {/* sidebar kiri (desktop) */}
        <nav className="hidden w-[72px] shrink-0 flex-col items-center gap-3 rounded-xl bg-[#0b0b10] py-4 md:flex">
          {navBtn("koleksi", "Collection", <CollectionIcon />, "grid size-12 place-items-center rounded-xl transition")}
          {navBtn("simpan", "Saved", <BookmarkIcon />, "grid size-12 place-items-center rounded-xl transition")}
        </nav>

        <main
          className="scroll-thin min-w-0 flex-1 overflow-y-auto rounded-xl"
          style={{ backgroundImage: "linear-gradient(180deg,#0b2a73 0%,#0a1535 30%,#07070d 60%)" }}
        >
          {children}
        </main>

        {tab && (
          <GamePanel tab={tab} onTab={setTab} onClose={() => setTab(null)} saved={saved} collection={collection} />
        )}
      </div>

      {/* nav bawah (mobile) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-white/10 bg-black md:hidden">
        {navBtn("koleksi", "Collection", <CollectionIcon />, "grid h-12 w-24 place-items-center rounded-xl transition")}
        {navBtn("simpan", "Saved", <BookmarkIcon />, "grid h-12 w-24 place-items-center rounded-xl transition")}
      </nav>
    </div>
  );
}
