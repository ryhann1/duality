import { prisma } from "./prisma";

// SEMENTARA (belum ada login): memakai akun user dari seed.
// Nanti ganti isi fungsi ini dengan getServerSession(authOptions) dari next-auth.
export async function getCurrentUser() {
  const email = process.env.DEV_USER_EMAIL ?? "user@duality.test";
  return prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, role: true, notifSeenAt: true, createdAt: true },
  });
}
