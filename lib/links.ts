// Semua tujuan di luar Regarfriends dikumpulkan di sini supaya mudah diganti saat URL produksi tersedia.

export const TITEN_URL = process.env.NEXT_PUBLIC_TITEN_URL ?? "http://localhost:3001";
const REGARMARKET_URL = "https://regarmarket.id";

/** Dashboard bisnis kreator di TITEN AI. */
export function titenDashboardUrl(): string {
  return `${TITEN_URL}/`;
}

/** Chat TITEN AI untuk mendaftar sebagai kreator. */
export function titenChatUrl(): string {
  return `${TITEN_URL}/chat?topik=daftar-kreator`;
}

/** Chat TITEN AI untuk bertanya soal peluang kreator Regarfriends. */
export function titenAskUrl(): string {
  return `${TITEN_URL}/chat?topik=peluang-kreator`;
}

/** Tanya TITEN dari Beranda: chat umum, tanpa topik. */
export function titenTanyaUrl(): string {
  return `${TITEN_URL}/chat`;
}

/** Tarik penghasilan lewat chat TITEN AI. */
export function titenPenarikanUrl(): string {
  return `${TITEN_URL}/chat?topik=tarik-penghasilan`;
}

/** Frontpage produk RegarMarket di TITEN AI: spesifikasi dan panduan ukuran. */
export function titenProductUrl(code: string): string {
  return `${TITEN_URL}/regarmarket/produk/${encodeURIComponent(code)}`;
}

/** Detail template desain di RegarMarket, membawa ref kreator untuk komisi. */
export function designTemplateUrl(code: string, ref: string): string {
  return `${REGARMARKET_URL}/desain/${encodeURIComponent(code)}?ref=${encodeURIComponent(ref)}`;
}
