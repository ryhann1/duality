import { notFound } from "next/navigation";
import { updateGame } from "../../../actions";
import { getGameForEdit, listCategories } from "@/lib/admin-queries";
import GameForm from "@/components/admin/GameForm";
import { a } from "@/components/admin/ui";

export default async function EditGamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [game, categories] = await Promise.all([getGameForEdit(Number(id)), listCategories()]);
  if (!game) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className={a.h1}>Edit game</h1>
        <p className={a.sub}>{game.title}</p>
      </div>

      <GameForm
        mode="edit"
        categories={categories}
        action={updateGame}
        initial={{
          id: game.id,
          title: game.title,
          description: game.description,
          categoryId: String(game.categoryId),
          status: game.status,
          itchUrl: game.itchUrl ?? "",
          coverImage: game.coverImage,
          images: game.images.map((i) => ({ id: i.id, imagePath: i.imagePath })),
        }}
      />
    </div>
  );
}
