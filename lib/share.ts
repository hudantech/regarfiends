// Tautan bagikan konten. Tiap tujuan hanyalah URL; tidak ada SDK/script pihak ketiga.

/** Alamat publik Regarfriends, untuk metadata Open Graph dan tautan bagikan dari server. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Halaman satu konten. Konten di server punya halaman sendiri (/p/<id>) dengan pratinjau tautan;
 * konten yang baru diunggah di browser ini belum ada di server, jadi diarahkan ke feed.
 */
export function postPath(id: string): string {
  return id.startsWith("rf-") ? `/#${id}` : `/p/${encodeURIComponent(id)}`;
}

export type ShareTarget = { id: string; label: string; href: string };

/** Tujuan bagikan lewat web. Instagram dan TikTok tidak punya tautan bagikan web: lewat menu bagikan HP. */
export function shareTargets(url: string, text: string): ShareTarget[] {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  return [
    { id: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}` },
    { id: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: "x", label: "X", href: `https://x.com/intent/post?text=${t}&url=${u}` },
    { id: "telegram", label: "Telegram", href: `https://t.me/share/url?url=${u}&text=${t}` },
    { id: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];
}

/** Teks singkat yang menyertai tautan. */
export function shareText(title: string | undefined, caption: string, creator: string): string {
  const head = title?.trim() || caption.split(/[.!?\n]/)[0].trim();
  return `${head} · @${creator} di Regarfriends`;
}
