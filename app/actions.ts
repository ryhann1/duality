"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

// Dipanggil saat lonceng dibuka -> titik merah hilang.
export async function markNotificationsSeen() {
  const user = await getCurrentUser();
  if (!user) return;
  await prisma.user.update({ where: { id: user.id }, data: { notifSeenAt: new Date() } });
}
