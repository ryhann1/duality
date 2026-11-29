import { getReportData } from "@/lib/admin-queries";
import { a } from "@/components/admin/ui";

export default async function AdminReportsPage() {
  const r = await getReportData();
  const maxCat = Math.max(1, ...r.byCategory.map((c) => c.gameCount));

  const summary = [
    { label: "Total games", value: r.stats.games },
    { label: "Available", value: r.available },
    { label: "Coming soon", value: r.comingSoon },
    { label: "Registered users", value: r.stats.users },
  ];

  const ranking = (title: string, rows: { id: number; title: string; count: number }[]) => (
    <section className={`${a.card} p-5`}>
      <h2 className="mb-3 text-base font-bold">{title}</h2>
      {rows.every((x) => x.count === 0) ? (
        <p className="text-sm text-white/60">No data yet.</p>
      ) : (
        <ol className="space-y-2">
          {rows
            .filter((x) => x.count > 0)
            .map((x, i) => (
              <li key={x.id} className="flex items-center gap-3 text-sm">
                <span className="w-5 text-white/40">{i + 1}.</span>
                <span className="min-w-0 flex-1 truncate font-semibold">{x.title}</span>
                <span className={a.badgeBlue}>{x.count}</span>
              </li>
            ))}
        </ol>
      )}
    </section>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className={a.h1}>Reports</h1>
        <p className={a.sub}>A summary of the content and activity on Duality.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.map((s) => (
          <div key={s.label} className={`${a.card} p-4`}>
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">{s.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-[#8fb0ff]">{s.value}</p>
          </div>
        ))}
      </div>

      <section className={`${a.card} p-5`}>
        <h2 className="mb-4 text-base font-bold">Games per category</h2>
        {r.byCategory.length === 0 ? (
          <p className="text-sm text-white/60">No categories yet.</p>
        ) : (
          <ul className="space-y-3">
            {r.byCategory.map((c) => (
              <li key={c.id} className="grid grid-cols-[120px_1fr_32px] items-center gap-3 text-sm sm:grid-cols-[160px_1fr_32px]">
                <span className="truncate font-semibold">{c.name}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-[#2f6bff]" style={{ width: `${(c.gameCount / maxCat) * 100}%` }} />
                </div>
                <span className="text-right text-white/70">{c.gameCount}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {ranking("Most saved games", r.topSaved)}
        {ranking("Most added to libraries", r.topLibrary)}
      </div>
    </div>
  );
}
