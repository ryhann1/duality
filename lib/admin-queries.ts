import { prisma } from "./prisma";

export async function getAdminStats() {
  const [games, categories, users, saved, library] = await Promise.all([
    prisma.game.count(),
    prisma.category.count(),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.savedGame.count(),
    prisma.collectionGame.count(),
  ]);
  return { games, categories, users, saved, library };
}

const listSelect = {
  id: true,
  title: true,
  slug: true,
  coverImage: true,
  status: true,
  isFeatured: true,
  createdAt: true,
  category: { select: { name: true } },
} as const;

export async function getRecentGames(take = 5) {
  return prisma.game.findMany({ orderBy: { createdAt: "desc" }, take, select: listSelect });
}

export async function listAdminGames(opts: { q?: string; category?: string }) {
  const q = opts.q?.trim();
  const categoryId = Number(opts.category);
  return prisma.game.findMany({
    where: {
      AND: [
        q ? { title: { contains: q, mode: "insensitive" } } : {},
        Number.isInteger(categoryId) && categoryId > 0 ? { categoryId } : {},
      ],
    },
    orderBy: { createdAt: "desc" },
    select: listSelect,
  });
}

export async function getGameForEdit(id: number) {
  if (!Number.isInteger(id)) return null;
  return prisma.game.findUnique({
    where: { id },
    include: { images: { orderBy: { id: "asc" } } },
  });
}

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
}

export async function listCategoriesWithCount() {
  const rows = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, description: true, _count: { select: { games: true } } },
  });
  return rows.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description, gameCount: c._count.games }));
}

export async function getReportData() {
  const [stats, byCategory, statusGroups, topSaved, topLibrary] = await Promise.all([
    getAdminStats(),
    listCategoriesWithCount(),
    prisma.game.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.game.findMany({
      orderBy: { savedBy: { _count: "desc" } },
      take: 5,
      select: { id: true, title: true, _count: { select: { savedBy: true } } },
    }),
    prisma.game.findMany({
      orderBy: { collectedBy: { _count: "desc" } },
      take: 5,
      select: { id: true, title: true, _count: { select: { collectedBy: true } } },
    }),
  ]);
  const statusCount = (s: string) => statusGroups.find((g) => g.status === s)?._count._all ?? 0;
  return {
    stats,
    byCategory,
    available: statusCount("AVAILABLE"),
    comingSoon: statusCount("COMING_SOON"),
    topSaved: topSaved.map((g) => ({ id: g.id, title: g.title, count: g._count.savedBy })),
    topLibrary: topLibrary.map((g) => ({ id: g.id, title: g.title, count: g._count.collectedBy })),
  };
}
