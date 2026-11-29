import Link from "next/link";
import GameCover from "./GameCover";
import type { GameCard } from "./types";

// Kotak kecil (8 game terbaru di bagian atas)
export function GameMiniCard({ game }: { game: GameCard }) {
  return (
    <Link
      href={`/game/${game.slug}`}
      className="flex items-center overflow-hidden rounded-md bg-white/10 transition hover:bg-white/20"
    >
      <GameCover src={game.coverImage} title={game.title} className="size-16 shrink-0 md:size-20" />
      <span className="line-clamp-2 px-3 text-sm font-bold md:px-4">{game.title}</span>
    </Link>
  );
}

// Kotak lebar "What's New?": teks di kiri, sampul di kanan. Semua ukuran sama.
export function NewGameCard({ game }: { game: GameCard }) {
  return (
    <Link
      href={`/game/${game.slug}`}
      className="flex h-48 w-[85%] min-w-[280px] shrink-0 snap-start gap-4 overflow-hidden rounded-xl bg-[linear-gradient(135deg,#1e4fd8,#0a1a4f)] p-4 transition hover:brightness-110 @4xl:w-auto @4xl:min-w-0"
    >
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
        <h3 className="line-clamp-2 text-xl font-extrabold leading-tight">{game.title}</h3>
        <p className="line-clamp-3 text-sm text-white/80">{game.description}</p>
      </div>
      <GameCover
        src={game.coverImage}
        title={game.title}
        className="aspect-[4/5] h-full shrink-0 rounded-lg shadow-lg shadow-black/40"
      />
    </Link>
  );
}

// Kartu standar (Other's Game & hasil pencarian)
export function GameTile({ game }: { game: GameCard }) {
  return (
    <Link href={`/game/${game.slug}`} className="group block rounded-lg p-2 transition hover:bg-white/10">
      <GameCover src={game.coverImage} title={game.title} className="aspect-square w-full rounded-md" />
      <p className="mt-3 truncate font-semibold">{game.title}</p>
      <p className="truncate text-sm text-white/60">{game.categoryName}</p>
    </Link>
  );
}
