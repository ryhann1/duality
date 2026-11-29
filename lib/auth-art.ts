import { getLatestGames } from "./games";

export type AuthArt = { title: string; cover: string } | null;

function normalize(src?: string | null): string | null {
  if (!src) return null;
  if (/^(https?:)?\/\//.test(src) || src.startsWith("/")) return src;
  return `/${src}`;
}

/**
 * Gambar panel kiri halaman login/register.
 *  - login    = game terbaru
 *  - register = game terbaru kedua (satu langkah di belakang login)
 *  - kalau baru ada 1 game, keduanya pakai game itu
 *  - kalau belum ada game, null (panel hanya gradasi)
 *
 * Memakai getLatestGames() milikmu supaya filter status/published tetap sama.
 */
export async function getAuthArt(): Promise<{ login: AuthArt; register: AuthArt }> {
  const rows = (await getLatestGames(2)) as unknown as Array<{
    title?: string;
    coverImage?: string | null;
  }>;

  const toArt = (g?: { title?: string; coverImage?: string | null }): AuthArt => {
    const cover = normalize(g?.coverImage);
    return g && cover ? { title: g.title ?? "", cover } : null;
  };

  const first = toArt(rows[0]);
  const second = toArt(rows[1]);
  return { login: first, register: second ?? first };
}
