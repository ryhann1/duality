"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const SLUG_RE = /^[a-z0-9-]{1,170}$/;

// Every action requires a logged-in user: guests are redirected to /login?next=/game/<slug>.
async function guard(gameId: number, slug: string) {
  const user = await requireUser(SLUG_RE.test(slug) ? `/game/${slug}` : "/home");
  const game = Number.isInteger(gameId)
    ? await prisma.game.findUnique({ where: { id: gameId }, select: { id: true } })
    : null;
  return { userId: user.id, gameId: game?.id ?? null };
}

export async function toggleSaved(gameId: number, slug: string) {
  const { userId, gameId: id } = await guard(gameId, slug);
  if (id === null) return;

  const removed = await prisma.savedGame.deleteMany({ where: { userId, gameId: id } });
  if (removed.count === 0) {
    await prisma.savedGame.upsert({
      where: { userId_gameId: { userId, gameId: id } },
      update: {},
      create: { userId, gameId: id },
    });
  }
  revalidatePath("/", "layout");
}

export async function addToLibrary(gameId: number, slug: string) {
  const { userId, gameId: id } = await guard(gameId, slug);
  if (id === null) return;

  await prisma.collectionGame.upsert({
    where: { userId_gameId: { userId, gameId: id } },
    update: {},
    create: { userId, gameId: id },
  });
  revalidatePath("/", "layout");
}

export async function removeFromLibrary(gameId: number, slug: string) {
  const { userId, gameId: id } = await guard(gameId, slug);
  if (id === null) return;

  await prisma.collectionGame.deleteMany({ where: { userId, gameId: id } });
  revalidatePath("/", "layout");
}
