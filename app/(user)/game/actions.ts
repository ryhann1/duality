"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

// Guest -> requireUser() mengarahkan ke /login.
export async function toggleSaved(gameId: number, _fd: FormData) {
  const user = await requireUser();
  const removed = await prisma.savedGame.deleteMany({ where: { userId: user.id, gameId } });
  if (removed.count === 0) {
    try {
      await prisma.savedGame.create({ data: { userId: user.id, gameId } });
    } catch {
      /* klik ganda: sudah ada */
    }
  }
  revalidatePath("/", "layout");
}

export async function toggleCollection(gameId: number, _fd: FormData) {
  const user = await requireUser();
  const removed = await prisma.collectionGame.deleteMany({ where: { userId: user.id, gameId } });
  if (removed.count === 0) {
    try {
      await prisma.collectionGame.create({ data: { userId: user.id, gameId } });
    } catch {
      /* klik ganda: sudah ada */
    }
  }
  revalidatePath("/", "layout");
}
