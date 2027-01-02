"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Camera01 } from "@untitledui-pro/icons/line";
import Avatar from "@/components/ui/Avatar";
import { simpanProfil, type UbahProfil } from "@/lib/feed-actions";
import { resizePhoto, saveProfileEdit, useProfileEdit, type ProfileEdit } from "@/lib/profile-edit";
import { BIO_MAX, bioError, NAME_MAX, nameError, normalizeUsername, USERNAME_MAX, usernameError } from "@/lib/profile-rules";
import type { Creator } from "@/lib/types";

type Props = { creator: Creator; taken: string[]; /** Simpan ke backend, bukan di perangkat. */ online?: boolean };

function Field({
  label,
  htmlFor,
  hint,
  error,
  count,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  error?: string | null;
  count?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {count && <span className="text-xs text-ink-muted tabular-nums">{count}</span>}
      </div>
      {children}
      {error ? (
        <p id={`${htmlFor}-msg`} className="text-xs text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${htmlFor}-msg`} className="text-xs text-ink-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

const inputBase =
  "w-full rounded-xl border bg-canvas px-3 text-[15px] text-ink outline-none placeholder:text-ink-muted focus:border-regar-orange";

/** Form Edit profil: foto, nama, username, bio. Disimpan ke backend, atau di perangkat bila datanya dummy. */
export default function EditProfilForm({ creator, taken, online = false }: Props) {
  const edit = useProfileEdit();
  const saved = online ? null : edit;
  const initial: ProfileEdit = saved ?? { username: creator.username, displayName: creator.displayName, bio: creator.bio, photo: creator.avatar ?? null };
  // Mulai dari data tersimpan; setelah pengguna mengubah sesuatu, pakai isian form.
  const [draft, setDraft] = useState<ProfileEdit | null>(null);
  const form = draft ?? initial;
  const set = (patch: Partial<ProfileEdit>) => setDraft({ ...form, ...patch });

  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const ids = { name: useId(), username: useId(), bio: useId() };

  const [saving, setSaving] = useState(false);
  /** Username yang ditolak backend karena sudah dipakai. */
  const [rejected, setRejected] = useState<string[]>([]);

  // Yang tidak diubah tidak diperiksa: nama dan username dari RegarMarket bisa saja di luar aturan ini.
  const errors = {
    displayName: form.displayName !== initial.displayName ? nameError(form.displayName) : null,
    username: form.username !== initial.username ? usernameError(form.username, [...taken, ...rejected]) : null,
    bio: form.bio !== initial.bio ? bioError(form.bio) : null,
  };
  const valid = !errors.displayName && !errors.username && !errors.bio;
  const changed =
    form.displayName !== initial.displayName || form.username !== initial.username || form.bio !== initial.bio || form.photo !== initial.photo;

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith("image/")) return setPhotoError("Pilih file gambar (JPG atau PNG).");
    try {
      set({ photo: await resizePhoto(file) });
    } catch {
      setPhotoError("Foto tidak bisa dibuka. Coba gambar lain.");
    }
  }

  /** Kirim yang berubah saja. Gagal: isian tetap ada, pesannya tampil. */
  async function simpanOnline() {
    const ubah: UbahProfil = {};
    if (form.displayName !== initial.displayName) ubah.displayName = form.displayName;
    if (form.username !== initial.username) ubah.username = form.username;
    if (form.bio !== initial.bio) ubah.bio = form.bio;
    if (form.photo !== initial.photo) ubah.photo = form.photo;
    setPhotoError(null);
    setSaving(true);
    const hasil = await simpanProfil(ubah).catch(() => ({ ok: false as const, message: "Belum tersimpan. Periksa koneksimu.", status: undefined }));
    setSaving(false);
    if (hasil.ok) return router.push("/profil");
    if (hasil.status === 409) setRejected((r) => [...r, form.username]);
    else setPhotoError(hasil.message);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!valid || !changed || saving) return;
    if (online) return void simpanOnline();
    saveProfileEdit({ ...form, displayName: form.displayName.trim(), bio: form.bio.trim() });
    router.push("/profil");
  }

  return (
    <form onSubmit={submit} noValidate className="flex min-h-full flex-col">
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-1 border-b border-hairline bg-canvas px-4 pt-[env(safe-area-inset-top)]">
        <Link href="/profil" aria-label="Batal, kembali ke profil" title="Kembali" className="-ml-2 flex size-10 items-center justify-center text-ink">
          <ArrowLeft size={22} aria-hidden />
        </Link>
        <h1 className="text-[17px] leading-[1.3] font-semibold text-ink">Edit profil</h1>
      </header>

      <div className="flex flex-col items-center gap-2 px-4 pt-6 pb-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          aria-label="Ubah foto profil"
          className="relative rounded-full"
        >
          <Avatar creator={{ displayName: form.displayName || creator.displayName }} size={96} photo={form.photo} />
          <span className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full border-2 border-canvas bg-ink text-on-media">
            <Camera01 size={16} aria-hidden />
          </span>
        </button>
        <div className="flex items-center gap-3 text-sm font-semibold">
          <button type="button" onClick={() => fileRef.current?.click()} className="text-regar-orange">
            Ubah foto
          </button>
          {form.photo && (
            <>
              <span aria-hidden className="h-4 w-px bg-hairline" />
              <button type="button" onClick={() => set({ photo: null })} className="text-ink-muted">
                Hapus foto
              </button>
            </>
          )}
        </div>
        {photoError && <p className="text-xs text-red-600">{photoError}</p>}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          data-testid="photo-input"
          onChange={(e) => {
            void pickPhoto(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      <div className="flex flex-col gap-5 px-4 pt-4 pb-6">
        <Field label="Nama" htmlFor={ids.name} count={`${form.displayName.length}/${NAME_MAX}`} error={touched || form.displayName !== initial.displayName ? errors.displayName : null}>
          <input
            id={ids.name}
            value={form.displayName}
            onChange={(e) => set({ displayName: e.target.value })}
            maxLength={NAME_MAX}
            autoComplete="name"
            aria-invalid={Boolean(errors.displayName)}
            aria-describedby={`${ids.name}-msg`}
            className={`${inputBase} h-12 ${errors.displayName ? "border-red-500" : "border-hairline"}`}
          />
        </Field>

        <Field
          label="Username"
          htmlFor={ids.username}
          count={`${form.username.length}/${USERNAME_MAX}`}
          error={errors.username}
          hint={<>Tautan profilmu: regarfriends/u/{form.username || "username"}</>}
        >
          <div
            className={`flex h-12 items-center rounded-xl border bg-canvas px-3 focus-within:border-regar-orange ${errors.username ? "border-red-500" : "border-hairline"}`}
          >
            <span aria-hidden className="text-[15px] text-ink-muted">
              @
            </span>
            <input
              id={ids.username}
              value={form.username}
              onChange={(e) => set({ username: normalizeUsername(e.target.value) })}
              maxLength={USERNAME_MAX}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-invalid={Boolean(errors.username)}
              aria-describedby={`${ids.username}-msg`}
              className="h-full min-w-0 flex-1 bg-transparent pl-0.5 text-[15px] text-ink outline-none"
            />
          </div>
        </Field>

        <Field label="Bio" htmlFor={ids.bio} count={`${form.bio.length}/${BIO_MAX}`} error={errors.bio} hint="Ceritakan singkat tentang dirimu atau komunitasmu.">
          <textarea
            id={ids.bio}
            value={form.bio}
            onChange={(e) => set({ bio: e.target.value })}
            maxLength={BIO_MAX}
            rows={3}
            aria-describedby={`${ids.bio}-msg`}
            className={`${inputBase} resize-none border-hairline py-2.5 leading-snug`}
          />
        </Field>
      </div>

      <div className="sticky bottom-0 mt-auto border-t border-hairline bg-canvas px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          disabled={!changed || !valid || saving}
          className="flex min-h-12 w-full items-center justify-center rounded-md bg-regar-orange text-[15px] font-semibold text-on-media active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted"
        >
          Simpan
        </button>
      </div>
    </form>
  );
}
