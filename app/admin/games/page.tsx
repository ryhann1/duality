import Link from "next/link";
import { listAdminGames, listCategories } from "@/lib/admin-queries";
import DeleteGameButton from "@/components/admin/DeleteGameButton";
import { a, formatDate } from "@/components/admin/ui";

export default async function AdminGamesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const [games, categories] = await Promise.all([listAdminGames({ q, category }), listCategories()]);
  const filtering = Boolean(q?.trim() || category);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={a.h1}>Games</h1>
          <p className={a.sub}>Add, edit, or remove the games shown on Duality.</p>
        </div>
        <Link href="/admin/games/new" className={a.btn}>Add game</Link>
      </div>

      {/* search + filter (plain GET form, no JavaScript needed) */}
      <form action="/admin/games" className="flex flex-col gap-2 sm:flex-row">
        <input name="q" defaultValue={q ?? ""} placeholder="Search by title…" className={`${a.input} sm:max-w-sm`} aria-label="Search games" />
        <select name="category" defaultValue={category ?? ""} className={`${a.select} sm:max-w-[220px]`} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button type="submit" className={a.btnGhost}>Search</button>
        {filtering && <Link href="/admin/games" className={a.btnGhost}>Clear</Link>}
      </form>

      <div className={`${a.card} overflow-x-auto`}>
        {games.length === 0 ? (
          <p className="p-8 text-center text-sm text-white/60">
            {filtering ? "No games match your search." : "No games yet. Click “Add game” to create the first one."}
          </p>
        ) : (
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-white/10">
              <tr>
                <th className={a.th}>Game</th>
                <th className={a.th}>Category</th>
                <th className={a.th}>Status</th>
                <th className={a.th}>Added</th>
                <th className={`${a.th} w-44`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {games.map((g) => (
                <tr key={g.id} className="hover:bg-white/[0.03]">
                  <td className={a.td}>
                    <div className="flex items-center gap-3">
                      <div className="size-12 shrink-0 overflow-hidden rounded-md bg-[linear-gradient(135deg,#1e4fd8,#050814)]">
                        {g.coverImage && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={g.coverImage} alt="" className="size-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/game/${g.slug}`} className="block truncate font-semibold hover:underline">{g.title}</Link>
                      </div>
                    </div>
                  </td>
                  <td className={a.td}>{g.category.name}</td>
                  <td className={a.td}>
                    <span className={g.status === "AVAILABLE" ? a.badgeBlue : a.badgeGray}>
                      {g.status === "AVAILABLE" ? "Available" : "Not available"}
                    </span>
                  </td>
                  <td className={`${a.td} text-white/60`}>{formatDate(g.createdAt)}</td>
                  <td className={a.td}>
                    <div className="flex items-center justify-start gap-1.5">
                      <Link href={`/admin/games/${g.id}/edit`} className={a.btnSmall}>Edit</Link>
                      <DeleteGameButton id={g.id} title={g.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
