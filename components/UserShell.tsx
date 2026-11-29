import AppShell from "@/components/AppShell";
import { getCurrentUser } from "@/lib/current-user";
import { getCollectionGames, getLatestGames, getSavedGames } from "@/lib/games";

// Komponen server yang mengambil data user dari DB.
// Harus dirender di dalam <Suspense> (syarat cacheComponents).
export default async function UserShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  const [latest, saved, collection] = await Promise.all([
    getLatestGames(5),
    user ? getSavedGames(user.id) : Promise.resolve([]),
    user ? getCollectionGames(user.id) : Promise.resolve([]),
  ]);

  // Titik merah: ada game yang dibuat setelah lonceng terakhir dibuka
  const since = user ? (user.notifSeenAt ?? user.createdAt) : null;
  const notifItems = latest.map((g) => ({ ...g, isNew: since ? new Date(g.createdAt) > since : false }));
  const hasNew = notifItems.some((g) => g.isNew);

  return (
    <AppShell
      userName={user?.name ?? "Guest"}
      isGuest={!user}
      isAdmin={user?.role === "ADMIN"}
      hasNew={hasNew}
      notifItems={notifItems}
      saved={saved}
      collection={collection}
    >
      {children}
    </AppShell>
  );
}
