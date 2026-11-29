import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser, safeNext } from "../../../lib/session";
import { AuthShell, AuthSkeleton } from "../AuthShell";
import RegisterForm from "../RegisterForm";

export const metadata = { title: "Register — Duality" };

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <RegisterView searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterView({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, user] = await Promise.all([searchParams, getSessionUser()]);
  const target = safeNext(next);
  if (user) redirect(target);

  return (
    <AuthShell variant="register">
      <RegisterForm next={target} />
    </AuthShell>
  );
}
