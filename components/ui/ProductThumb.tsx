import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";

/** Tanpa `size`, thumbnail mengisi penuh wadahnya. */
export default function ProductThumb({ product, size, rounded = "rounded-lg" }: { product: Product; size?: number; rounded?: string }) {
  const style = size ? { width: size, height: size } : undefined;
  const box = size ? "" : "size-full";
  if (product.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image} alt="" style={style} className={`${rounded} ${box} shrink-0 bg-surface-chip object-cover`} />;
  }
  return (
    <span style={style} className={`${rounded} ${box} flex shrink-0 items-center justify-center bg-surface-chip text-ink-muted`}>
      <ShoppingBag size={size ? Math.round(size / 2.5) : 40} aria-hidden />
    </span>
  );
}
