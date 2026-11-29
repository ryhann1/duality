import Link from "next/link";
import { toggleCollection, toggleSaved } from "@/app/(user)/game/actions";
import { BookmarkIcon, CollectionIcon } from "./icons";
import PendingButton from "./PendingButton";

const box = "inline-flex h-12 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition";
const idle = "border-white/15 bg-white/5 text-white/80 hover:border-white/30 hover:text-white";
const active = "border-[#2f6bff] bg-[#1a2a63] text-white";
const primary =
  "inline-flex h-12 items-center rounded-xl bg-[#2f6bff] px-5 text-sm font-bold text-white transition hover:brightness-110";

/**
 * Guest: semua tombol menuju /login?next=<halaman ini>, dan itchUrl TIDAK dikirim ke HTML.
 * User login: Save & Collection berupa toggle, itch.io terbuka di tab baru
 * (kalau game belum punya link, tombolnya nonaktif).
 */
export default function GameActions({
  gameId,
  slug,
  itchUrl,
  isGuest,
  saved,
  collected,
}: {
  gameId: number;
  slug: string;
  itchUrl: string | null;
  isGuest: boolean;
  saved: boolean;
  collected: boolean;
}) {
  if (isGuest) {
    const loginHref = `/login?next=${encodeURIComponent(`/game/${slug}`)}`;
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link href={loginHref} className={`${box} ${idle}`}>
          <BookmarkIcon width={20} height={20} /> Save
        </Link>
        <Link href={loginHref} className={`${box} ${idle}`}>
          <CollectionIcon width={20} height={20} /> Add to collection
        </Link>
        <Link href={loginHref} className={primary}>
          Open on itch.io
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <form action={toggleSaved.bind(null, gameId)}>
        <PendingButton className={`${box} ${saved ? active : idle}`}>
          <BookmarkIcon width={20} height={20} /> {saved ? "Saved" : "Save"}
        </PendingButton>
      </form>
      <form action={toggleCollection.bind(null, gameId)}>
        <PendingButton className={`${box} ${collected ? active : idle}`}>
          <CollectionIcon width={20} height={20} /> {collected ? "In collection" : "Add to collection"}
        </PendingButton>
      </form>
      {itchUrl ? (
        <a href={itchUrl} target="_blank" rel="noopener noreferrer" className={primary}>
          Open on itch.io
        </a>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-12 cursor-not-allowed items-center rounded-xl border border-white/10 bg-white/5 px-5 text-sm font-semibold text-white/40"
        >
          itch.io link coming soon
        </span>
      )}
    </div>
  );
}
