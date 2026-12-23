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

/** Link referral kreator: pendaftar dari link ini tercatat di bawah kreator tersebut. */
export function referralPath(username: string): string {
  return `/gabung?ref=${encodeURIComponent(username)}`;
}

/** `native`: tidak punya tautan bagikan web, dikirim lewat menu bagikan HP (Web Share API). */
export type ShareTarget = { id: string; label: string; href: string; native?: boolean };

/**
 * Baris depan sheet Bagikan, urutan yang paling sering dipakai di Indonesia.
 * Instagram dan TikTok tidak punya tautan bagikan web: lewat menu bagikan HP.
 * Aplikasi lain (mis. LinkedIn) tetap lewat "Aplikasi lainnya".
 */
export function shareTargets(url: string, text: string): ShareTarget[] {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  return [
    { id: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}` },
    { id: "instagram", label: "Instagram", href: "", native: true },
    { id: "tiktok", label: "TikTok", href: "", native: true },
    { id: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: "telegram", label: "Telegram", href: `https://t.me/share/url?url=${u}&text=${t}` },
    { id: "x", label: "X", href: `https://x.com/intent/post?text=${t}&url=${u}` },
  ];
}

/** Teks singkat yang menyertai tautan. */
export function shareText(title: string | undefined, caption: string, creator: string): string {
  const head = title?.trim() || caption.split(/[.!?\n]/)[0].trim();
  return `${head} · @${creator} di Regarfriends`;
}
