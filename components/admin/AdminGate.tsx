import { requireAdmin } from "@/lib/admin";
import AdminShell from "./AdminShell";

// Reads the session cookie, so it must be rendered inside <Suspense> (cacheComponents).
export default async function AdminGate({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <AdminShell name={admin.name}>{children}</AdminShell>;
}
