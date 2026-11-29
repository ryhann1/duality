import Link from "next/link";
import LogoMark from "./Logo";
import { display } from "../lib/fonts";

/** Nama web. Ganti BRAND_NAME kalau namanya beda. */
export const BRAND_NAME = "Duality";

/**
 * Nama web bergaya: huruf lebar, kapital, dua sisi seperti logonya
 * (separuh pertama putih, separuh kedua gradasi biru).
 * Ukuran mengikuti font-size induknya.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  const cut = Math.ceil(BRAND_NAME.length / 2);
  return (
    <span className={`${display.className} font-extrabold uppercase tracking-[0.14em] ${className}`}>
      <span className="text-white">{BRAND_NAME.slice(0, cut)}</span>
      <span className="bg-gradient-to-r from-[#2f6bff] to-[#8fb0ff] bg-clip-text text-transparent">
        {BRAND_NAME.slice(cut)}
      </span>
    </span>
  );
}

export default function Brand({
  className,
  size = 30,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <Link href="/" className={className} aria-label={`${BRAND_NAME} — home`}>
      <LogoMark size={size} />
      <Wordmark />
    </Link>
  );
}
