import Link from "next/link";
import Brand from "@/components/Brand";
import { logoutAction } from "@/app/(auth)/actions";
import AdminNav from "./AdminNav";

export default function AdminShell({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#07070d] text-white md:flex">
      <aside className="flex shrink-0 flex-col gap-4 border-b border-white/10 bg-black p-4 md:sticky md:top-0 md:h-dvh md:w-64 md:border-b-0 md:border-r md:p-5">
        <div className="flex items-center justify-between gap-3">
          <Brand className="inline-flex items-center gap-2.5 text-lg font-bold" size={28} />
          <span className="rounded-full bg-[#2f6bff]/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#8fb0ff]">
            Admin
          </span>
        </div>

        <AdminNav />

        <div className="mt-auto hidden flex-col gap-2 border-t border-white/10 pt-4 md:flex">
          <p className="truncate text-xs text-white/50">Signed in as {name}</p>
          <Link href="/home" className="rounded-lg px-3.5 py-2 text-sm font-semibold text-white/65 hover:bg-white/5 hover:text-white">
            View website
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="w-full rounded-lg px-3.5 py-2 text-left text-sm font-semibold text-white/65 hover:bg-white/5 hover:text-white">
              Logout
            </button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        {/* mobile-only quick links (the sidebar footer is hidden on small screens) */}
        <div className="mb-4 flex items-center justify-end gap-2 md:hidden">
          <Link href="/home" className="text-xs font-semibold text-white/65 hover:text-white">View website</Link>
          <form action={logoutAction}>
            <button type="submit" className="text-xs font-semibold text-white/65 hover:text-white">Logout</button>
          </form>
        </div>
        {children}
      </main>
    </div>
  );
}
