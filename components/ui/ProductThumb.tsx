import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";

export default function ProductThumb({ product, size, rounded = "rounded-lg" }: { product: Product; size: number; rounded?: string }) {
  const style = { width: size, height: size };
  if (product.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image} alt="" style={style} className={`${rounded} shrink-0 bg-surface-chip object-cover`} />;
  }
  return (
    <span style={style} className={`${rounded} flex shrink-0 items-center justify-center bg-surface-chip text-ink-muted`}>
      <ShoppingBag size={Math.round(size / 2.5)} aria-hidden />
    </span>
  );
}
