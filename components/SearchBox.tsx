"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CloseIcon, SearchIcon } from "./icons";

export default function SearchBox() {
  const router = useRouter();
  const sp = useSearchParams();
  const [value, setValue] = useState(sp.get("q") ?? "");

  // Search automatically after the user stops typing
  useEffect(() => {
    const t = setTimeout(() => {
      const next = value.trim();
      if ((sp.get("q") ?? "") === next) return;
      const params = new URLSearchParams(sp.toString());
      if (next) params.set("q", next);
      else params.delete("q");
      const qs = params.toString();
      router.replace(qs ? `/home?${qs}` : "/home");
    }, 350);
    return () => clearTimeout(t);
  }, [value, sp, router]);

  return (
    <div className="flex h-11 w-full max-w-xl items-center gap-2 rounded-full bg-[#14141c] px-4 ring-1 ring-white/10 focus-within:ring-2 focus-within:ring-white">
      <SearchIcon className="shrink-0 text-white/70" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search games..."
        aria-label="Search games"
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/40"
      />
      {value && (
        <button type="button" onClick={() => setValue("")} aria-label="Clear search" className="text-white/70 hover:text-white">
          <CloseIcon width={20} height={20} />
        </button>
      )}
    </div>
  );
}
