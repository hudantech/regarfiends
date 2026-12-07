/**
 * Link beli ke regarmarket. Pola URL produk asli belum diketahui (PRD §9 no. 2),
 * jadi sementara memakai halaman pencarian dengan kode produk.
 */
export function buildBuyUrl(code: string, ref: string): string {
  return `https://regarmarket.id/search?q=${encodeURIComponent(code)}&ref=${encodeURIComponent(ref)}`;
}
