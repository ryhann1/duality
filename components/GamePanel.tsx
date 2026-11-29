"use client";

import Link from "next/link";
import GameCover from "./GameCover";
import { CloseIcon } from "./icons";
import type { GameCard } from "./types";

export type PanelTab = "koleksi" | "simpan"; // internal keys (used by AppShell), not shown to users

export default function GamePanel({
  tab,
  onTab,
  onClose,
  saved,
  collection,
}: {
  tab: PanelTab;
  onTab: (t: PanelTab) => void;
  onClose: () => void;
  saved: GameCard[];
  collection: GameCard[];
}) {
  const list = tab === "simpan" ? saved : collection;
  const heading = tab === "simpan" ? "Saved games" : "Your collection";
  const empty = tab === "simpan" ? "No saved games yet." : "Your collection is empty.";

  const tabBtn = (t: PanelTab, label: string) => (
    <button
      type="button"
      onClick={() => onTab(t)}
      className={`border-b-2 pb-1 text-base font-bold transition ${
        tab === t ? "border-[#2f6bff] text-white" : "border-transparent text-white/60 hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  return (
    <aside className="fixed inset-x-2 bottom-16 top-[60px] z-30 flex flex-col overflow-hidden rounded-xl bg-[#0b0b10] md:static md:inset-auto md:z-auto md:w-[340px] md:shrink-0">
      <div className="flex items-center justify-between px-5 pt-5">
        <div className="flex gap-5">
          {tabBtn("koleksi", "Collection")}
          {tabBtn("simpan", "Saved")}
        </div>
        <button type="button" onClick={onClose} aria-label="Close panel" className="text-white/70 hover:text-white">
          <CloseIcon />
        </button>
      </div>

      <p className="px-5 pt-5 text-sm text-white/60">{heading}</p>

      {list.length === 0 ? (
        <p className="px-5 pt-6 text-sm text-white/50">{empty}</p>
      ) : (
        <ul className="scroll-thin mt-3 flex-1 overflow-y-auto px-2 pb-4">
          {list.map((g) => (
            <li key={g.id}>
              <Link href={`/game/${g.slug}`} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-white/10">
                <GameCover src={g.coverImage} title={g.title} className="size-14 shrink-0 rounded-md" />
                <span className="min-w-0 flex-1 truncate font-semibold">{g.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
