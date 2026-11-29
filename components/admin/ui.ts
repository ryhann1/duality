// Shared Tailwind classes for the admin area (black / blue / white, same as the rest of Duality).
export const a = {
  card: "rounded-xl border border-white/10 bg-[#0b0b10]",
  h1: "text-2xl font-bold md:text-3xl",
  sub: "mt-1 text-sm text-white/60",
  btn: "inline-flex h-10 items-center justify-center rounded-lg bg-[#2f6bff] px-4 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-progress disabled:opacity-60",
  btnGhost:
    "inline-flex h-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-semibold text-white transition hover:border-white/30",
  btnSmall:
    "inline-flex h-8 items-center justify-center rounded-md border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white transition hover:border-white/30",
  btnDanger:
    "inline-flex h-8 items-center justify-center rounded-md border border-red-500/40 bg-red-500/10 px-3 text-xs font-semibold text-red-300 transition hover:bg-red-500/20",
  btnDangerSolid:
    "inline-flex h-10 items-center justify-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-progress disabled:opacity-60",
  input:
    "h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#2f6bff]",
  select:
    "h-11 w-full rounded-lg border border-white/10 bg-[#0b0b10] px-3 text-sm text-white outline-none transition focus:border-[#2f6bff]",
  textarea:
    "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#2f6bff]",
  label: "mb-1.5 block text-xs font-semibold text-white/80",
  hint: "mt-1.5 text-xs text-white/45",
  error: "rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300",
  th: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/50",
  td: "px-4 py-3 align-middle text-sm",
  badgeBlue: "inline-flex rounded-full bg-[#2f6bff]/20 px-2.5 py-0.5 text-xs font-semibold text-[#8fb0ff]",
  badgeGray: "inline-flex rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white/70",
};

export function formatDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}
