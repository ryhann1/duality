import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser, safeNext } from "../../../lib/session";
import { AuthShell, AuthSkeleton } from "../AuthShell";
import LoginForm from "../LoginForm";

export const metadata = { title: "Login — Duality" };

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <LoginView searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginView({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, user] = await Promise.all([searchParams, getSessionUser()]);
  const target = safeNext(next);
  if (user) redirect(target);

  return (
    <AuthShell variant="login">
      <LoginForm next={target} />
    </AuthShell>
  );
}
