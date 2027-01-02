// Aturan isian Edit profil. Fungsi murni: dipakai form dan tes.

export const NAME_MAX = 30;
export const BIO_MAX = 80;
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 24;

/** Username dirapikan saat diketik: huruf kecil, tanpa spasi dan tanpa "@" di depan. */
export function normalizeUsername(raw: string): string {
  return raw.replace(/^@+/, "").replace(/\s+/g, "").toLowerCase();
}

/** Pesan galat username, atau null bila valid. `taken`: username akun lain. */
export function usernameError(username: string, taken: readonly string[]): string | null {
  if (username.length < USERNAME_MIN) return `Minimal ${USERNAME_MIN} karakter.`;
  if (username.length > USERNAME_MAX) return `Maksimal ${USERNAME_MAX} karakter.`;
  if (!/^[a-z0-9._]+$/.test(username)) return "Hanya huruf kecil, angka, titik (.), dan garis bawah (_).";
  if (/^[._]|[._]$/.test(username)) return "Tidak boleh diawali atau diakhiri titik/garis bawah.";
  if (/\.\./.test(username)) return "Tidak boleh ada dua titik berurutan.";
  if (taken.includes(username)) return "Username ini sudah dipakai akun lain.";
  return null;
}

export function nameError(name: string): string | null {
  if (!name.trim()) return "Nama wajib diisi.";
  if (name.length > NAME_MAX) return `Maksimal ${NAME_MAX} karakter.`;
  return null;
}

export function bioError(bio: string): string | null {
  return bio.length > BIO_MAX ? `Maksimal ${BIO_MAX} karakter.` : null;
}
