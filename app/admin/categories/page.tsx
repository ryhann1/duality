import { listCategoriesWithCount } from "@/lib/admin-queries";
import CategoryManager from "@/components/admin/CategoryManager";
import { a } from "@/components/admin/ui";

export default async function AdminCategoriesPage() {
  const categories = await listCategoriesWithCount();

  return (
    <div className="space-y-6">
      <div>
        <h1 className={a.h1}>Categories</h1>
        <p className={a.sub}>Categories appear as filters on the home page once they contain a game.</p>
      </div>
      <CategoryManager categories={categories} />
    </div>
  );
}
