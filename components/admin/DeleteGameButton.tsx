"use client";

import { useState, useTransition } from "react";
import { deleteGame } from "@/app/admin/actions";
import ConfirmDialog from "./ConfirmDialog";
import { a } from "./ui";

export default function DeleteGameButton({ id, title }: { id: number; title: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("id", String(id));
      await deleteGame(fd);
      setOpen(false);
    });
  }

  return (
    <>
      <button type="button" className={a.btnDanger} onClick={() => setOpen(true)} aria-label={`Delete ${title}`}>
        Delete
      </button>
      <ConfirmDialog
        open={open}
        title={`Delete \u201C${title}\u201D?`}
        message="This permanently removes the game and its images, and takes it out of every user's saved list and collection. This cannot be undone."
        pending={pending}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
