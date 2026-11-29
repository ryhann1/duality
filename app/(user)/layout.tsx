import { Suspense } from "react";
import UserShell from "@/components/UserShell";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="h-dvh bg-black" />}>
      <UserShell>{children}</UserShell>
    </Suspense>
  );
}