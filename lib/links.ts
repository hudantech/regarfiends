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

/** Frontpage produk RegarMarket di TITEN AI: spesifikasi dan panduan ukuran. */
export function titenProductUrl(code: string): string {
  return `${TITEN_URL}/regarmarket/produk/${encodeURIComponent(code)}`;
}

/** Detail template desain di RegarMarket, membawa ref kreator untuk komisi. */
export function designTemplateUrl(code: string, ref: string): string {
  return `${REGARMARKET_URL}/desain/${encodeURIComponent(code)}?ref=${encodeURIComponent(ref)}`;
}
