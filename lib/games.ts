import { prisma } from "./prisma";
import type { GameCard } from "@/components/types";

const cardSelect = {
  id: true,
  title: true,
  slug: true,
  coverImage: true,
  description: true,
  status: true,
  createdAt: true,
  category: { select: { name: true } },
} as const;

type Row = {
  id: number;
  title: string;
  slug: string;
  coverImage: string | null;
  description: string;
  status: "COMING_SOON" | "AVAILABLE";
  createdAt: Date;
  category: { name: string };
};

function toCard(g: Row): GameCard {
  return {
    id: g.id,
    title: g.title,
    slug: g.slug,
    coverImage: g.coverImage,
    description: g.description,
    status: g.status,
    categoryName: g.category.name,
    createdAt: g.createdAt.toISOString(),
  };
}

// Semua game, terbaru dulu.
export async function getAllGames(): Promise<GameCard[]> {
  const rows = await prisma.game.findMany({ orderBy: { createdAt: "desc" }, select: cardSelect });
  return rows.map(toCard);
}

export async function getLatestGames(limit: number): Promise<GameCard[]> {
  const rows = await prisma.game.findMany({ orderBy: { createdAt: "desc" }, take: limit, select: cardSelect });
  return rows.map(toCard);
}

// Pencarian judul + filter kategori.
export async function searchGames(opts: { q?: string; category?: string }): Promise<GameCard[]> {
  const q = opts.q?.trim();
  const rows = await prisma.game.findMany({
    where: {
      AND: [
        q ? { title: { contains: q, mode: "insensitive" } } : {},
        opts.category ? { category: { slug: opts.category } } : {},
      ],
    },
    orderBy: { createdAt: "desc" },
    select: cardSelect,
  });
  return rows.map(toCard);
}

// Hanya kategori yang sudah punya game.
export async function getCategoriesWithGames() {
  return prisma.category.findMany({
    where: { games: { some: {} } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });
}

export async function getSavedGames(userId: number): Promise<GameCard[]> {
  const rows = await prisma.savedGame.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { game: { select: cardSelect } },
  });
  return rows.map((r) => toCard(r.game));
}

export async function getCollectionGames(userId: number): Promise<GameCard[]> {
  const rows = await prisma.collectionGame.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { game: { select: cardSelect } },
  });
  return rows.map((r) => toCard(r.game));
}
