// Shown instantly while /home or a game page loads its data (keeps navigation instant).
export default function UserLoading() {
  return (
    <div className="animate-pulse px-5 pb-10 pt-4" aria-busy="true" aria-label="Loading">
      <div className="flex gap-2 py-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-8 w-20 rounded-full bg-white/10" />
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-16 rounded-md bg-white/10 md:h-20" />
        ))}
      </div>
      <div className="mt-10 h-48 rounded-xl bg-white/10" />
    </div>
  );
}
