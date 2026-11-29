import { prisma } from "./prisma";
import { getSessionUserId } from "./session";

// User yang sedang login (dari cookie sesi). null kalau guest.
export async function getCurrentUser() {
  const id = await getSessionUserId();
  if (id === null) return null;
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, notifSeenAt: true, createdAt: true },
  });
}
