import { buildBuyUrl } from "@/lib/buy-url";
import type { Product } from "@/lib/types";

export default function BeliLink({ product, creator, size = "sm" }: { product: Product; creator: string; size?: "sm" | "md" }) {
  return (
    <a
      href={buildBuyUrl(product.code, creator)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Beli ${product.name}`}
      className={`flex shrink-0 items-center justify-center rounded-full bg-regar-orange font-semibold text-on-media transition-transform active:scale-[.96] active:bg-regar-orange-pressed ${
        size === "sm" ? "min-h-8 px-3 text-xs" : "min-h-9 px-4 text-sm"
      }`}
    >
      Beli
    </a>
  );
}
