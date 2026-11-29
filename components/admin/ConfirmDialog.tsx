"use client";

import { useEffect, useId, useRef } from "react";
import { a } from "./ui";

/**
 * Pop-up konfirmasi (native <dialog>): Esc menutup, klik latar menutup,
 * fokus terkunci di dalam pop-up. Selama `pending`, pop-up tidak bisa ditutup.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  pendingLabel = "Deleting…",
  pending = false,
  error,
  hideConfirm = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  pendingLabel?: string;
  pending?: boolean;
  error?: string | null;
  hideConfirm?: boolean; // dipakai saat aksi memang tidak boleh dilakukan
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        if (pending) e.preventDefault(); // Esc diabaikan saat sedang memproses
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !pending) onClose(); // klik latar
      }}
      className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-white/10 bg-[#101018] p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="space-y-4 p-6">
        <h2 id={titleId} className="text-lg font-bold leading-snug">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-white/70">{message}</p>
        {error && (
          <p className={a.error} role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={a.btnGhost} onClick={onClose} disabled={pending}>
            {hideConfirm ? "Close" : "Cancel"}
          </button>
          {!hideConfirm && (
            <button type="button" className={a.btnDangerSolid} onClick={onConfirm} disabled={pending}>
              {pending ? pendingLabel : confirmLabel}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
