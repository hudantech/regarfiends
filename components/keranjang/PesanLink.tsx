import { designTemplateUrl } from "@/lib/links";
import type { Product } from "@/lib/types";

/** Keranjang kuning: pesan lewat detail template desain RegarMarket. */
export default function PesanLink({ product, creator, size = "sm", href }: { product: Product; creator: string; size?: "sm" | "md" | "lg"; /** Ganti tujuan bawaan (template desain dengan ref kreator). */ href?: string }) {
  const sizing = { sm: "min-h-8 px-3 text-xs", md: "min-h-9 px-4 text-sm", lg: "min-h-12 flex-1 px-4 text-base" }[size];
  return (
    <a
      href={href ?? designTemplateUrl(product.code, creator)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Pesan ${product.name}`}
      className={`flex shrink-0 items-center justify-center rounded-full bg-regar-orange font-semibold text-on-media transition-transform active:scale-[.96] active:bg-regar-orange-pressed ${sizing}`}
    >
      Pesan
    </a>
  );
}
