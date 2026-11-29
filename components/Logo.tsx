// Logo Duality: lingkaran dengan dua sisi hitam-putih yang saling berlawanan.
export default function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} role="img" aria-label="Duality">
      <circle cx="20" cy="20" r="18" fill="#000" stroke="#fff" strokeWidth="2.5" />
      <path d="M20 2A18 18 0 0 0 2 20H20z" fill="#fff" />
      <path d="M20 38A18 18 0 0 0 38 20H20z" fill="#fff" />
    </svg>
  );
}
