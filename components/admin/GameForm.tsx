"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import type { FormState } from "@/app/admin/types";
import { a } from "./ui";

type Cat = { id: number; name: string };

export type GameFormInitial = {
  id?: number;
  title: string;
  description: string;
  categoryId: string;
  status: string;
  itchUrl: string;
  coverImage: string | null;
  images: { id: number; imagePath: string }[];
};

export const EMPTY_GAME: GameFormInitial = {
  title: "",
  description: "",
  categoryId: "",
  status: "AVAILABLE",
  itchUrl: "",
  coverImage: null,
  images: [],
};

const ACCEPT = "image/jpeg,image/png,image/webp";
const ALLOWED = ACCEPT.split(",");
const MAX_SHOTS = 3;
const MAX_BYTES = 4 * 1024 * 1024;

type Shot = { id: number; file: File; url: string };

export default function GameForm({
  mode,
  categories,
  initial,
  action,
}: {
  mode: "create" | "edit";
  categories: Cat[];
  initial: GameFormInitial;
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const v = state.values; // text fields come back from the server when it rejects the form

  const [removed, setRemoved] = useState<number[]>([]);
  const errorRef = useRef<HTMLParagraphElement>(null);

  // ----- cover: kept in React state so it survives a rejected submit -----
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);
  const coverPickerRef = useRef<HTMLInputElement>(null);
  const coverHolderRef = useRef<HTMLInputElement>(null);
  const coverUrlRef = useRef<string | null>(null);

  // ----- screenshots: one dropzone, images accumulate until you submit -----
  const [shots, setShots] = useState<Shot[]>([]);
  const [shotMsg, setShotMsg] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const holderRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const shotsRef = useRef<Shot[]>([]);
  const nextId = useRef(1);

  const keeping = initial.images.filter((i) => !removed.includes(i.id));
  const slots = Math.max(MAX_SHOTS - keeping.length, 0);
  const active = shots.slice(0, slots);

  useEffect(() => {
    shotsRef.current = shots;
  }, [shots]);
  useEffect(() => {
    coverUrlRef.current = coverPreview;
  }, [coverPreview]);

  // free preview URLs when leaving the page
  useEffect(() => {
    return () => {
      shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url));
      if (coverUrlRef.current) URL.revokeObjectURL(coverUrlRef.current);
    };
  }, []);

  // Put the files back into the hidden inputs after EVERY render. React clears file inputs
  // when the server rejects the form; this restores them, so nothing has to be chosen again.
  useEffect(() => {
    const shotInput = holderRef.current;
    if (shotInput) {
      const dt = new DataTransfer();
      active.forEach((s) => dt.items.add(s.file));
      shotInput.files = dt.files;
    }
    const coverInput = coverHolderRef.current;
    if (coverInput) {
      const dt = new DataTransfer();
      if (coverFile) dt.items.add(coverFile);
      coverInput.files = dt.files;
    }
  });

  // bring the error message into view
  useEffect(() => {
    if (state.error) errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [state]);

  function chooseCover(f: File | null) {
    if (f && !ALLOWED.includes(f.type)) return setCoverError("Only JPG, PNG or WebP images are allowed.");
    if (f && f.size > MAX_BYTES) return setCoverError("The cover must be 4 MB or smaller.");
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverError(null);
    setCoverFile(f);
    setCoverPreview(f ? URL.createObjectURL(f) : null);
  }

  function addFiles(list: FileList | File[] | null) {
    if (!list) return;
    const room = slots - shots.length;
    const accepted: Shot[] = [];
    let msg: string | null = null;

    for (const f of Array.from(list)) {
      if (!ALLOWED.includes(f.type)) {
        msg = "Only JPG, PNG or WebP images are allowed.";
      } else if (f.size > MAX_BYTES) {
        msg = "Each image must be 4 MB or smaller.";
      } else if (accepted.length >= room) {
        msg = `Only ${slots} more screenshot${slots === 1 ? "" : "s"} can be added. Extra files were ignored.`;
      } else {
        accepted.push({ id: nextId.current++, file: f, url: URL.createObjectURL(f) });
      }
    }
    setShotMsg(msg);
    if (accepted.length) setShots((cur) => [...cur, ...accepted]);
  }

  function removeShot(id: number) {
    const s = shots.find((x) => x.id === id);
    if (s) URL.revokeObjectURL(s.url);
    setShots((cur) => cur.filter((x) => x.id !== id));
    setShotMsg(null);
  }

  const coverSrc = coverPreview ?? initial.coverImage;
  const total = keeping.length + active.length;

  return (
    <form
      action={formAction}
      className="grid gap-6 lg:grid-cols-[1fr_360px]"
      onSubmit={(e) => {
        // the browser already checks the required text fields; the cover needs its own check
        if (mode === "create" && !coverFile) {
          e.preventDefault();
          setCoverError("Upload a cover image.");
          document.getElementById("cover-btn")?.focus();
        }
      }}
    >
      {mode === "edit" && <input type="hidden" name="id" value={initial.id} />}
      {removed.map((id) => (
        <input key={id} type="hidden" name="removeImage" value={id} />
      ))}

      {/* ---------- left: details ---------- */}
      <div className={`${a.card} space-y-5 p-5 md:p-6`}>
        {state.error && (
          <p ref={errorRef} className={a.error} role="alert">
            {state.error}
          </p>
        )}

        <div>
          <label className={a.label} htmlFor="title">Name</label>
          <input id="title" name="title" className={a.input} minLength={2} maxLength={150} placeholder="e.g. Kotak Kota"
            defaultValue={v?.title ?? initial.title} required />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={a.label} htmlFor="categoryId">Category</label>
            <select id="categoryId" name="categoryId" className={a.select}
              defaultValue={v?.categoryId ?? initial.categoryId} required>
              <option value="" disabled>Choose a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={a.label} htmlFor="status">Status</label>
            <select id="status" name="status" className={a.select} defaultValue={v?.status ?? initial.status}>
              <option value="AVAILABLE">Available</option>
              <option value="COMING_SOON">Not available</option>
            </select>
          </div>
        </div>

        <div>
          <label className={a.label} htmlFor="itchUrl">itch.io link (optional)</label>
          <input id="itchUrl" name="itchUrl" type="url" className={a.input} maxLength={255}
            placeholder="https://yourstudio.itch.io/your-game" defaultValue={v?.itchUrl ?? initial.itchUrl} />
          <p className={a.hint}>Logged-in players see an “Open on itch.io” button that opens this link.</p>
        </div>

        <div>
          <label className={a.label} htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={8} minLength={10} maxLength={5000} className={a.textarea}
            placeholder="What is the game about?" defaultValue={v?.description ?? initial.description} required />
        </div>
      </div>

      {/* ---------- right: images ---------- */}
      <div className="space-y-6">
        <div className={`${a.card} p-5`}>
          <label className={a.label} htmlFor="cover-btn">Cover image {mode === "create" ? "(required)" : ""}</label>
          <div className="mb-3 aspect-[4/5] w-full max-w-[220px] overflow-hidden rounded-lg border border-white/10 bg-[linear-gradient(135deg,#1e4fd8,#050814)]">
            {coverSrc && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverSrc} alt="Cover preview" className="size-full object-cover" />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button id="cover-btn" type="button" className={a.btnSmall} onClick={() => coverPickerRef.current?.click()}>
              {coverFile ? "Change image" : "Choose image"}
            </button>
            {coverFile && (
              <>
                <span className="max-w-[160px] truncate text-xs text-white/60" title={coverFile.name}>
                  {coverFile.name}
                </span>
                <button type="button" className="text-xs text-white/50 underline hover:text-white" onClick={() => chooseCover(null)}>
                  Remove
                </button>
              </>
            )}
          </div>

          {/* picker (no name) + holder (carries the file into the submit) */}
          <input
            ref={coverPickerRef}
            type="file"
            accept={ACCEPT}
            hidden
            onChange={(e) => {
              chooseCover(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />
          <input ref={coverHolderRef} name="cover" type="file" hidden tabIndex={-1} aria-hidden="true" />

          {coverError && <p className="mt-2 text-xs text-red-300" role="alert">{coverError}</p>}
          <p className={a.hint}>
            JPG, PNG or WebP, max 4 MB.{mode === "edit" ? " Leave empty to keep the current cover." : ""}
          </p>
        </div>

        <div className={`${a.card} p-5`}>
          <div className="flex items-center justify-between">
            <p className={`${a.label} !mb-0`}>Gameplay screenshots (optional)</p>
            <span className="text-xs text-white/50">{total}/{MAX_SHOTS}</span>
          </div>

          {/* screenshots already saved (edit mode) */}
          {initial.images.length > 0 && (
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {initial.images.map((img) => {
                const isRemoved = removed.includes(img.id);
                return (
                  <li key={img.id} className="space-y-1.5">
                    <div className={`aspect-video overflow-hidden rounded-md border border-white/10 ${isRemoved ? "opacity-30" : ""}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.imagePath} alt="Screenshot" className="size-full object-cover" />
                    </div>
                    <button
                      type="button"
                      className={`${isRemoved ? a.btnSmall : a.btnDanger} w-full`}
                      onClick={() =>
                        setRemoved((cur) => (cur.includes(img.id) ? cur.filter((x) => x !== img.id) : [...cur, img.id]))
                      }
                    >
                      {isRemoved ? "Undo" : "Remove"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* new screenshots waiting to be uploaded */}
          {active.length > 0 && (
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {active.map((s) => (
                <li key={s.id} className="space-y-1.5">
                  <div className="aspect-video overflow-hidden rounded-md border border-[#2f6bff]/60">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.url} alt="New screenshot preview" className="size-full object-cover" />
                  </div>
                  <button type="button" className={`${a.btnDanger} w-full`} onClick={() => removeShot(s.id)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* the single upload box */}
          {slots - active.length > 0 ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                addFiles(e.dataTransfer.files);
              }}
              className={`mt-3 rounded-xl border border-dashed p-4 text-center transition ${
                dragging ? "border-[#2f6bff] bg-[#2f6bff]/10" : "border-white/20 bg-white/5"
              }`}
            >
              <p className="text-sm text-white/70">Drop images here</p>
              <button type="button" className={`${a.btnSmall} mt-2`} onClick={() => pickerRef.current?.click()}>
                Choose images
              </button>
              <p className={a.hint}>
                Add one at a time or {slots - active.length > 1 ? `up to ${slots - active.length} at once` : "one more"}.
                JPG, PNG or WebP, max 4 MB each.
              </p>
            </div>
          ) : (
            <p className={`${a.hint} mt-3`}>
              All {MAX_SHOTS} slots are used. Remove a screenshot to add a different one.
            </p>
          )}

          <input
            ref={pickerRef}
            type="file"
            accept={ACCEPT}
            multiple
            hidden
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = ""; // so the same file can be chosen again later
            }}
          />
          <input ref={holderRef} name="screenshots" type="file" multiple hidden tabIndex={-1} aria-hidden="true" />

          {shotMsg && <p className="mt-2 text-xs text-red-300" role="alert">{shotMsg}</p>}
          {shots.length > slots && (
            <p className="mt-2 text-xs text-amber-300">
              Only the first {slots} new image{slots === 1 ? "" : "s"} will be uploaded.
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className={a.btn} disabled={pending}>
            {pending ? "Saving…" : mode === "create" ? "Create game" : "Save changes"}
          </button>
          <Link href="/admin/games" className={a.btnGhost}>Cancel</Link>
        </div>
      </div>
    </form>
  );
}
