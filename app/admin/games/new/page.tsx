import Link from "next/link";
import { createGame } from "../../actions";
import { listCategories } from "@/lib/admin-queries";
import GameForm, { EMPTY_GAME } from "@/components/admin/GameForm";
import { a } from "@/components/admin/ui";

export default async function NewGamePage() {
  const categories = await listCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className={a.h1}>Add game</h1>
        <p className={a.sub}>Fill in the details, upload a cover and up to 3 gameplay screenshots.</p>
      </div>

      {categories.length === 0 ? (
        <div className={`${a.card} p-6 text-sm`}>
          <p className="text-white/70">You need at least one category before adding a game.</p>
          <Link href="/admin/categories" className={`${a.btn} mt-4`}>Create a category</Link>
        </div>
      ) : (
        <GameForm mode="create" categories={categories} initial={EMPTY_GAME} action={createGame} />
      )}
    </div>
  );
}
