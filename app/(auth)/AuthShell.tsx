import Brand from "../../components/Brand";
import { getAuthArt } from "../../lib/auth-art";

const HEADLINE = "Ready to Explore the World with Your Friends?";
const COPY: Record<"login" | "register", string> = {
  login:
    "Your journey through the universe starts here. Log in to continue your adventure and explore the endless possibilities of Duality.",
  register:
    "Your journey through the universe starts here. Join us to continue your adventure and explore the endless possibilities of Duality.",
};

const PAGE = "grid min-h-dvh place-items-center bg-black p-3 text-white sm:p-6 lg:p-10";

export async function AuthShell({
  variant,
  children,
}: {
  variant: "login" | "register";
  children: React.ReactNode;
}) {
  const art = (await getAuthArt())[variant];

  return (
    <main className={PAGE}>
      <div className="grid min-h-[600px] w-full max-w-[1180px] overflow-hidden rounded-[28px] border border-white/10 bg-[#0c0e16] shadow-[0_24px_64px_rgba(47,107,255,0.10)] md:grid-cols-2">
        <aside className="relative m-2.5 min-h-[220px] overflow-hidden rounded-[22px] bg-gradient-to-br from-[#06102e] via-[#1a3fb0] to-brand text-white md:mr-0 md:min-h-[560px]">
          {art && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="absolute inset-0 h-full w-full object-cover" src={art.cover} alt="" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 via-40% to-transparent to-70%" />
          <Brand
            size={22}
            className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 py-2 pl-3 pr-4 text-[0.8rem] font-bold text-white backdrop-blur"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
            <h2 className="max-w-[16em] text-[1.15rem] font-bold leading-tight md:mb-3.5 md:text-[2rem]">
              {HEADLINE}
            </h2>
            <p className="hidden max-w-[34em] text-xs leading-relaxed text-white/80 md:block">
              {COPY[variant]}
            </p>
          </div>
        </aside>
        <section className="flex flex-col justify-center p-7 sm:p-12 lg:p-[72px]">{children}</section>
      </div>
    </main>
  );
}

export function AuthSkeleton() {
  return <main className={PAGE} aria-busy="true" />;
}
