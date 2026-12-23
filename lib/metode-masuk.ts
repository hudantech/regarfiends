export const METODE_MASUK = ["hp", "email", "google", "facebook", "instagram", "tiktok"] as const;
export type MetodeMasuk = (typeof METODE_MASUK)[number];
