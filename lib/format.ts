function withDots(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** 126999 → "Rp126.999" */
export function formatRupiah(n: number): string {
  return `Rp${withDots(n)}`;
}

function shorten(n: number, divisor: number, suffix: string): string {
  const value = (Math.floor((n / divisor) * 10) / 10).toFixed(1).replace(/\.0$/, "").replace(".", ",");
  return `${value}${suffix}`;
}

/** 88 → "88", 1200 → "1,2rb", 1500000 → "1,5jt" */
export function formatCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return shorten(n, 1000, "rb");
  return shorten(n, 1_000_000, "jt");
}
