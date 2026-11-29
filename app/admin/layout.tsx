import { Suspense } from "react";
import AdminGate from "@/components/admin/AdminGate";

export const metadata = { title: "Admin — Duality" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#07070d]" />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
