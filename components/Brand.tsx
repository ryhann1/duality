import Link from "next/link";
import LogoMark from "./Logo";

/** Logo (LogoMark) + nama web. Ganti BRAND_NAME kalau namanya beda. */
export const BRAND_NAME = "Duality";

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
      <span>{BRAND_NAME}</span>
    </Link>
  );
}
