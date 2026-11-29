import Link from "next/link";
import { notFound } from "next/navigation";
import GameActions from "@/components/GameActions";
import GameCover from "@/components/GameCover";
import { getCurrentUser } from "@/lib/current-user";
import { getGameDetail, getUserGameFlags } from "@/lib/game-detail";

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [game, user] = await Promise.all([getGameDetail(slug), getCurrentUser()]);
  if (!game) notFound();

  const flags = user ? await getUserGameFlags(user.id, game.id) : { saved: false, collected: false };
  const released = game.releaseDate?.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
  const available = game.status === "AVAILABLE";

  return (
    <div className="px-5 pb-12 pt-6">
      <Link href="/home" className="text-sm text-white/60 transition hover:text-white">
        ← Back to home
      </Link>

      <div className="mt-5 flex flex-col gap-6 md:flex-row md:gap-8">
        <GameCover
          src={game.coverImage}
          title={game.title}
          className="aspect-[4/5] w-48 shrink-0 rounded-xl shadow-xl shadow-black/40 md:w-64"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-white/10 px-3 py-1">{game.category.name}</span>
            <span
              className={`rounded-full px-3 py-1 font-semibold ${
                available ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"
              }`}
            >
              {available ? "Available" : "Not available"}
            </span>
            {released && <span className="text-white/60">Release: {released}</span>}
          </div>

          <h1 className="mt-3 text-3xl font-extrabold leading-tight md:text-5xl">{game.title}</h1>

          <div className="mt-6">
            <GameActions
              gameId={game.id}
              slug={game.slug}
              itchUrl={user ? game.itchUrl : null}
              isGuest={!user}
              saved={flags.saved}
              collected={flags.collected}
            />
            {!user && (
              <p className="mt-3 text-sm text-white/60">
                <Link href={`/login?next=${encodeURIComponent(`/game/${game.slug}`)}`} className="font-semibold text-[#6f98ff] hover:underline">
                  Log in
                </Link>{" "}
                or{" "}
                <Link href="/register" className="font-semibold text-[#6f98ff] hover:underline">
                  sign up
                </Link>{" "}
                to save games, add them to your collection, and open them on itch.io.
              </p>
            )}
          </div>

          <p className="mt-8 max-w-3xl whitespace-pre-line leading-relaxed text-white/80">{game.description}</p>
        </div>
      </div>

      {game.images.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-bold">Screenshots</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {game.images.map((img) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={img.id}
                src={img.imagePath}
                alt={`${game.title} screenshot`}
                loading="lazy"
                className="aspect-video w-full rounded-xl object-cover"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
