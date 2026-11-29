import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { getAdminStats, getRecentGames } from "@/lib/admin-queries";
import { a, formatDate } from "@/components/admin/ui";

export default async function AdminDashboard() {
  const [admin, stats, recent] = await Promise.all([requireAdmin(), getAdminStats(), getRecentGames(5)]);

  const cards = [
    { label: "Games", value: stats.games },
    { label: "Categories", value: stats.categories },
    { label: "Registered users", value: stats.users },
    { label: "Saved games", value: stats.saved },
    { label: "Library entries", value: stats.library },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={a.h1}>Dashboard</h1>
          <p className={a.sub}>Welcome back, {admin.name}.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/games/new" className={a.btn}>Add game</Link>
          <Link href="/admin/categories" className={a.btnGhost}>Manage categories</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className={`${a.card} p-4`}>
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">{c.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-[#8fb0ff]">{c.value}</p>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recently added</h2>
          <Link href="/admin/games" className="text-sm font-semibold text-[#8fb0ff] hover:underline">View all</Link>
        </div>
        <div className={`${a.card} divide-y divide-white/10`}>
          {recent.length === 0 ? (
            <p className="p-6 text-sm text-white/60">No games yet. Add your first game to get started.</p>
          ) : (
            recent.map((g) => (
              <Link key={g.id} href={`/admin/games/${g.id}/edit`} className="flex items-center gap-3 p-3 transition hover:bg-white/5">
                <div className="size-12 shrink-0 overflow-hidden rounded-md bg-[linear-gradient(135deg,#1e4fd8,#050814)]">
                  {g.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={g.coverImage} alt="" className="size-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{g.title}</p>
                  <p className="text-xs text-white/50">{g.category.name} · {formatDate(g.createdAt)}</p>
                </div>
                <span className={g.status === "AVAILABLE" ? a.badgeBlue : a.badgeGray}>
                  {g.status === "AVAILABLE" ? "Available" : "Coming Soon"}
                </span>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
