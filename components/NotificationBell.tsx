"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { markNotificationsSeen } from "@/app/actions";
import { BellIcon } from "./icons";
import GameCover from "./GameCover";
import type { NotifItem } from "./types";

export default function NotificationBell({ hasNew, items }: { hasNew: boolean; items: NotifItem[] }) {
  const [open, setOpen] = useState(false);
  const [dot, setDot] = useState(hasNew);
  const [, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && dot) {
      setDot(false); // the red dot disappears once the bell is opened
      startTransition(() => {
        void markNotificationsSeen();
      });
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label="Notifications"
        className="relative grid size-10 place-items-center rounded-full text-white/70 transition hover:text-white"
      >
        <BellIcon />
        {dot && <span className="absolute right-2 top-2 size-2.5 rounded-full bg-red-500 ring-2 ring-black" />}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(20rem,90vw)] rounded-xl bg-[#101018] p-2 shadow-2xl ring-1 ring-white/10">
          <p className="px-3 py-2 text-sm font-bold">Latest games</p>
          {items.length === 0 ? (
            <p className="px-3 pb-3 text-sm text-white/60">No games yet.</p>
          ) : (
            <ul>
              {items.map((g) => (
                <li key={g.id}>
                  <Link
                    href={`/game/${g.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/10"
                  >
                    <GameCover src={g.coverImage} title={g.title} className="size-11 shrink-0 rounded-md" />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{g.title}</span>
                    {g.isNew && <span className="rounded-full bg-[#2f6bff] px-2 py-0.5 text-[10px] font-bold">NEW</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
