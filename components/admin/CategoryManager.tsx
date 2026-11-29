"use client";

import { useState, useTransition } from "react";
import { createCategory, deleteCategory, updateCategory } from "@/app/admin/actions";
import ConfirmDialog from "./ConfirmDialog";
import { a } from "./ui";

type Cat = { id: number; name: string; slug: string; description: string | null; gameCount: number };

export default function CategoryManager({ categories }: { categories: Cat[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <AddCategory />
      <div className={`${a.card} divide-y divide-white/10`}>
        {categories.length === 0 ? (
          <p className="p-6 text-sm text-white/60">No categories yet. Add your first one.</p>
        ) : (
          categories.map((c) => <CategoryRow key={c.id} cat={c} />)
        )}
      </div>
    </div>
  );
}

function AddCategory() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(fd: FormData) {
    const res = await createCategory(fd);
    if (res.error) {
      setError(res.error);
    } else {
      setError(null);
      setName("");
      setDescription("");
    }
  }

  return (
    <form action={onSubmit} className={`${a.card} h-fit space-y-4 p-5`}>
      <h2 className="text-base font-bold">Add category</h2>
      {error && <p className={a.error} role="alert">{error}</p>}
      <div>
        <label className={a.label} htmlFor="new-name">Name</label>
        <input id="new-name" name="name" className={a.input} maxLength={100} placeholder="e.g. Simulation"
          value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className={a.label} htmlFor="new-desc">Description (optional)</label>
        <textarea id="new-desc" name="description" rows={3} maxLength={500} className={a.textarea}
          value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <button type="submit" className={a.btn}>Add category</button>
    </form>
  );
}

function CategoryRow({ cat }: { cat: Cat }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [confirming, setConfirming] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function onSave(fd: FormData) {
    const res = await updateCategory(fd);
    if (res.error) setError(res.error);
    else {
      setError(null);
      setEditing(false);
    }
  }

  function confirmDelete() {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("id", String(cat.id));
      const res = await deleteCategory(fd);
      if (res.error) setDeleteError(res.error);
      else setConfirming(false);
    });
  }

  function closeDialog() {
    setConfirming(false);
    setDeleteError(null);
  }

  if (editing) {
    return (
      <form action={onSave} className="space-y-3 p-4">
        <input type="hidden" name="id" value={cat.id} />
        {error && <p className={a.error} role="alert">{error}</p>}
        <input name="name" className={a.input} maxLength={100} defaultValue={cat.name} aria-label="Category name" required />
        <textarea name="description" rows={2} maxLength={500} className={a.textarea}
          defaultValue={cat.description ?? ""} aria-label="Category description" />
        <div className="flex gap-2">
          <button type="submit" className={a.btn}>Save</button>
          <button type="button" className={a.btnGhost} onClick={() => { setEditing(false); setError(null); }}>Cancel</button>
        </div>
      </form>
    );
  }

  const inUse = cat.gameCount > 0;

  return (
    <div className="flex flex-wrap items-center gap-3 p-4">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{cat.name}</p>
        <p className="truncate text-xs text-white/50">
          {cat.gameCount} game{cat.gameCount === 1 ? "" : "s"}
          {cat.description ? ` · ${cat.description}` : ""}
        </p>
        {error && <p className="mt-1.5 text-xs text-red-300" role="alert">{error}</p>}
      </div>

      <div className="flex items-center gap-1.5">
        <button type="button" className={a.btnSmall} onClick={() => { setEditing(true); setError(null); }}>Edit</button>
        <button type="button" className={a.btnDanger} onClick={() => setConfirming(true)} aria-label={`Delete ${cat.name}`}>
          Delete
        </button>
      </div>

      <ConfirmDialog
        open={confirming}
        title={`Delete \u201C${cat.name}\u201D?`}
        message={
          inUse
            ? `This category still has ${cat.gameCount} game${cat.gameCount === 1 ? "" : "s"}. Move or delete them first.`
            : "This category will be removed permanently. This cannot be undone."
        }
        hideConfirm={inUse}
        pending={pending}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      />
    </div>
  );
}
