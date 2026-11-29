"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { slugify, uniqueSlug } from "@/lib/slug";
import { deleteUpload, saveImage, UploadError } from "@/lib/uploads";
import type { CategoryResult, FormState, GameFormValues } from "./types";

const MAX_SHOTS = 3;
const STATUSES = ["COMING_SOON", "AVAILABLE"] as const; // shown as "Not available" / "Available"
type Status = (typeof STATUSES)[number];

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const isFile = (v: FormDataEntryValue): v is File => typeof v !== "string" && v.size > 0;

/** Only https://itch.io/... or https://<name>.itch.io/... is accepted. Empty = no link yet. */
function parseItchUrl(raw: string): { url: string | null } | { error: string } {
  if (!raw) return { url: null };
  if (raw.length > 255) return { error: "The itch.io link is too long (max 255 characters)." };
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    const ok = u.protocol === "https:" && (host === "itch.io" || host.endsWith(".itch.io")) && !u.username && !u.password;
    if (!ok) return { error: "The link must be an https://…itch.io URL." };
    return { url: u.toString() };
  } catch {
    return { error: "Enter a valid itch.io link (https://yourstudio.itch.io/your-game)." };
  }
}

type GameData = {
  title: string;
  description: string;
  categoryId: number;
  status: Status;
  itchUrl: string | null;
};

function parseGameFields(fd: FormData): { values: GameFormValues } & ({ error: string } | { data: GameData }) {
  const values: GameFormValues = {
    title: str(fd, "title"),
    description: str(fd, "description"),
    categoryId: str(fd, "categoryId"),
    status: str(fd, "status"),
    itchUrl: str(fd, "itchUrl"),
  };
  const fail = (error: string) => ({ values, error });

  if (values.title.length < 2 || values.title.length > 150) return fail("Title must be 2–150 characters.");
  if (values.description.length < 10 || values.description.length > 5000)
    return fail("Description must be 10–5000 characters.");

  const categoryId = Number(values.categoryId);
  if (!Number.isInteger(categoryId) || categoryId < 1) return fail("Choose a category.");

  if (!STATUSES.includes(values.status as Status)) return fail("Choose a valid status.");

  const itch = parseItchUrl(values.itchUrl);
  if ("error" in itch) return fail(itch.error);

  return {
    values,
    data: {
      title: values.title,
      description: values.description,
      categoryId,
      status: values.status as Status,
      itchUrl: itch.url,
    },
  };
}

/* ------------------------------------------------------------------ games */

export async function createGame(_prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();

  const parsed = parseGameFields(fd);
  if ("error" in parsed) return { error: parsed.error, values: parsed.values };
  const { data, values } = parsed;

  const cover = fd.get("cover");
  if (!(cover instanceof File) || cover.size === 0) return { error: "Upload a cover image.", values };

  // The form has up to 3 separate screenshot inputs (all named "screenshots"); empty ones are skipped.
  const shots = fd.getAll("screenshots").filter(isFile);
  if (shots.length > MAX_SHOTS) return { error: `You can upload up to ${MAX_SHOTS} screenshots.`, values };

  const category = await prisma.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
  if (!category) return { error: "That category no longer exists.", values };

  const saved: string[] = [];
  try {
    const coverUrl = await saveImage(cover, "covers");
    saved.push(coverUrl);
    const shotUrls: string[] = [];
    for (const f of shots) {
      const u = await saveImage(f, "screenshots");
      saved.push(u);
      shotUrls.push(u);
    }

    const slug = await uniqueSlug(slugify(data.title, "game"), async (s) =>
      Boolean(await prisma.game.findUnique({ where: { slug: s }, select: { id: true } })),
    );

    await prisma.game.create({
      data: {
        ...data,
        slug,
        userId: admin.id,
        coverImage: coverUrl,
        images: { create: shotUrls.map((imagePath) => ({ imagePath })) },
      },
    });
  } catch (e) {
    await Promise.all(saved.map(deleteUpload)); // don't leave orphan files behind
    if (e instanceof UploadError) return { error: e.message, values };
    throw e;
  }

  revalidatePath("/", "layout");
  redirect("/admin/games");
}

export async function updateGame(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();

  const id = Number(fd.get("id"));
  const game = Number.isInteger(id) ? await prisma.game.findUnique({ where: { id }, include: { images: true } }) : null;
  if (!game) return { error: "Game not found." };

  const parsed = parseGameFields(fd);
  if ("error" in parsed) return { error: parsed.error, values: parsed.values };
  const { data, values } = parsed;

  const removeIds = fd
    .getAll("removeImage")
    .map((v) => Number(v))
    .filter((n) => game.images.some((img) => img.id === n));
  const newShots = fd.getAll("screenshots").filter(isFile);
  const keeping = game.images.length - removeIds.length;
  if (keeping + newShots.length > MAX_SHOTS) {
    return {
      error: `A game can have at most ${MAX_SHOTS} screenshots (keeping ${keeping}, adding ${newShots.length}).`,
      values,
    };
  }

  const category = await prisma.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
  if (!category) return { error: "That category no longer exists.", values };

  const coverEntry = fd.get("cover");
  const newCover = coverEntry instanceof File && coverEntry.size > 0 ? coverEntry : null;

  const saved: string[] = [];
  try {
    const coverUrl = newCover ? await saveImage(newCover, "covers") : null;
    if (coverUrl) saved.push(coverUrl);
    const shotUrls: string[] = [];
    for (const f of newShots) {
      const u = await saveImage(f, "screenshots");
      saved.push(u);
      shotUrls.push(u);
    }

    await prisma.$transaction([
      prisma.gameImage.deleteMany({ where: { id: { in: removeIds }, gameId: game.id } }),
      prisma.game.update({
        where: { id: game.id },
        data: {
          ...data,
          ...(coverUrl ? { coverImage: coverUrl } : {}),
          images: { create: shotUrls.map((imagePath) => ({ imagePath })) },
        },
      }),
    ]);
  } catch (e) {
    await Promise.all(saved.map(deleteUpload));
    if (e instanceof UploadError) return { error: e.message, values };
    throw e;
  }

  // DB is updated -> now remove the files that are no longer used
  for (const img of game.images) if (removeIds.includes(img.id)) await deleteUpload(img.imagePath);
  if (newCover) await deleteUpload(game.coverImage);

  revalidatePath("/", "layout");
  redirect("/admin/games");
}

export async function deleteGame(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  if (!Number.isInteger(id)) return;

  const game = await prisma.game.findUnique({ where: { id }, include: { images: true } });
  if (!game) return;

  // saved_games / collection_games / game_images rows are removed by ON DELETE CASCADE
  await prisma.game.delete({ where: { id } });
  await Promise.all([deleteUpload(game.coverImage), ...game.images.map((i) => deleteUpload(i.imagePath))]);

  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------- categories */

function parseCategory(fd: FormData): { name: string; description: string | null } | { error: string } {
  const name = str(fd, "name");
  const description = str(fd, "description");
  if (name.length < 2 || name.length > 100) return { error: "Category name must be 2–100 characters." };
  if (description.length > 500) return { error: "Description can be at most 500 characters." };
  return { name, description: description || null };
}

export async function createCategory(fd: FormData): Promise<CategoryResult> {
  await requireAdmin();
  const parsed = parseCategory(fd);
  if ("error" in parsed) return { error: parsed.error };

  const dup = await prisma.category.findFirst({ where: { name: { equals: parsed.name, mode: "insensitive" } } });
  if (dup) return { error: "A category with this name already exists." };

  const slug = await uniqueSlug(slugify(parsed.name, "category"), async (s) =>
    Boolean(await prisma.category.findUnique({ where: { slug: s }, select: { id: true } })),
  );
  await prisma.category.create({ data: { ...parsed, slug } });

  revalidatePath("/", "layout");
  return {};
}

export async function updateCategory(fd: FormData): Promise<CategoryResult> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const current = Number.isInteger(id) ? await prisma.category.findUnique({ where: { id } }) : null;
  if (!current) return { error: "Category not found." };

  const parsed = parseCategory(fd);
  if ("error" in parsed) return { error: parsed.error };

  const dup = await prisma.category.findFirst({
    where: { name: { equals: parsed.name, mode: "insensitive" }, NOT: { id } },
  });
  if (dup) return { error: "A category with this name already exists." };

  let slug = current.slug;
  if (parsed.name !== current.name) {
    slug = await uniqueSlug(slugify(parsed.name, "category"), async (s) => {
      const found = await prisma.category.findUnique({ where: { slug: s }, select: { id: true } });
      return Boolean(found && found.id !== id);
    });
  }
  await prisma.category.update({ where: { id }, data: { ...parsed, slug } });

  revalidatePath("/", "layout");
  return {};
}

export async function deleteCategory(fd: FormData): Promise<CategoryResult> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  if (!Number.isInteger(id)) return { error: "Category not found." };

  const games = await prisma.game.count({ where: { categoryId: id } });
  if (games > 0) {
    return { error: `This category still has ${games} game${games === 1 ? "" : "s"}. Move or delete them first.` };
  }
  await prisma.category.deleteMany({ where: { id } });

  revalidatePath("/", "layout");
  return {};
}
