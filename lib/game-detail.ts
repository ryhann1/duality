import { prisma } from "./prisma";

export async function getGameDetail(slug: string) {
  return prisma.game.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      coverImage: true,
      itchUrl: true,
      status: true,
      releaseDate: true,
      category: { select: { name: true } },
      images: { orderBy: { id: "asc" }, select: { id: true, imagePath: true } },
    },
  });
}

export async function getUserGameFlags(userId: number, gameId: number) {
  const key = { userId_gameId: { userId, gameId } };
  const [saved, collected] = await Promise.all([
    prisma.savedGame.findUnique({ where: key, select: { id: true } }),
    prisma.collectionGame.findUnique({ where: key, select: { id: true } }),
  ]);
  return { saved: Boolean(saved), collected: Boolean(collected) };
}
