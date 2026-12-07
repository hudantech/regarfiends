const HASHTAG = /#[\p{L}\p{N}_]+/gu;

/** Tagar unik dalam teks, huruf kecil, sesuai urutan kemunculan. */
export function extractHashtags(text: string): string[] {
  return [...new Set((text.match(HASHTAG) ?? []).map((t) => t.toLowerCase()))];
}

/** Tagar yang paling banyak dipakai di sejumlah caption. */
export function trendingHashtags(captions: string[], limit: number): string[] {
  const counts = new Map<string, number>();
  for (const caption of captions) {
    for (const tag of extractHashtags(caption)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag]) => tag);
}
