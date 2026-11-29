export default function GameCover({ src, title, className = "" }: { src: string | null; title: string; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={title} loading="lazy" className={`object-cover ${className}`} />;
  }
  return (
    <div
      aria-label={title}
      className={`grid place-items-center bg-[linear-gradient(135deg,#1e4fd8,#050814)] text-2xl font-extrabold text-white/90 ${className}`}
    >
      {title.slice(0, 1).toUpperCase()}
    </div>
  );
}
