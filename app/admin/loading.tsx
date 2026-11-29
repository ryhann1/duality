// Shown instantly while an admin page loads its data (keeps navigation instant).
export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <div className="h-8 w-48 rounded-lg bg-white/10" />
        <div className="h-4 w-72 max-w-full rounded bg-white/5" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl border border-white/10 bg-[#0b0b10]" />
        ))}
      </div>
      <div className="h-64 rounded-xl border border-white/10 bg-[#0b0b10]" />
    </div>
  );
}
