import Link from "next/link";
import { GameMiniCard, GameTile, NewGameCard } from "@/components/GameCards";
import { getAllGames, getCategoriesWithGames, searchGames } from "@/lib/games";

type SearchParams = Promise<{ q?: string; category?: string }>;

function chipHref(category: string | null, q?: string) {
  const p = new URLSearchParams();
  if (category) p.set("category", category);
  if (q) p.set("q", q);
  const qs = p.toString();
  return qs ? `/home?${qs}` : "/home";
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const { q, category } = await searchParams;
  const query = q?.trim() || undefined;
  const categories = await getCategoriesWithGames();
  const filtering = Boolean(query || category);

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
      active ? "bg-white text-black" : "bg-white/10 text-white hover:bg-white/20"
    }`;

  const chips = (
    <div className="sticky top-0 z-10 -mx-5 flex gap-2 overflow-x-auto bg-[#0b2a73]/80 px-5 py-4 backdrop-blur">
      <Link href={chipHref(null, query)} className={chip(!category)}>
        All
      </Link>
      {categories.map((c) => (
        <Link key={c.id} href={chipHref(c.slug, query)} className={chip(category === c.slug)}>
          {c.name}
        </Link>
      ))}
    </div>
  );

  // ---- search / category filter mode ----
  if (filtering) {
    const results = await searchGames({ q: query, category });
    const catName = categories.find((c) => c.slug === category)?.name;
    return (
      <div className="@container px-5 pb-10">
        {chips}
        <h2 className="mb-4 mt-2 text-2xl font-bold">
          {query ? `Results for \u201C${query}\u201D` : catName ?? "Results"}
          {query && catName ? ` in ${catName}` : ""}
        </h2>
        {results.length === 0 ? (
          <p className="text-white/60">No games found.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 @2xl:grid-cols-3 @4xl:grid-cols-4 @6xl:grid-cols-6">
            {results.map((g) => (
              <GameTile key={g.id} game={g} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // ---- home ----
  const all = await getAllGames();
  const top8 = all.slice(0, 8);
  const newest = all.slice(0, 3);
  const others = all.length > 8 ? all.slice(8) : all; // if there are only 8, still show them here too

  return (
    <div className="@container px-5 pb-10">
      {chips}

      {all.length === 0 ? (
        <p className="mt-10 text-white/60">No games yet. Add some from the admin dashboard.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-3 @5xl:grid-cols-4">
            {top8.map((g) => (
              <GameMiniCard key={g.id} game={g} />
            ))}
          </div>

          <section className="mt-10">
            <h2 className="mb-4 text-2xl font-bold">What&apos;s New?</h2>
            <div className="scroll-thin flex snap-x gap-4 overflow-x-auto pb-2 @4xl:grid @4xl:grid-cols-3 @4xl:overflow-visible">
              {newest.map((g) => (
                <NewGameCard key={g.id} game={g} />
              ))}
            </div>
          </section>

          <section className="mt-10">
            <h2 className="mb-4 text-2xl font-bold">Other&apos;s Game</h2>
            <div className="grid grid-cols-2 gap-2 @2xl:grid-cols-3 @4xl:grid-cols-4 @6xl:grid-cols-6">
              {others.map((g) => (
                <GameTile key={g.id} game={g} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
