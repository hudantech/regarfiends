import { ShoppingBag02 } from "@untitledui-pro/icons/line";
import type { Product } from "@/lib/types";

type Props = { product: Product; size?: number; rounded?: string; feed?: boolean };

/**
 * Tanpa `size`, thumbnail mengisi penuh wadahnya.
 * Di feed (`feed`) produk memakai gambar dari kontennya; di tempat lain memakai motif RegarMarket.
 */
export default function ProductThumb({ product, size, rounded = "rounded-lg", feed = false }: Props) {
  const style = size ? { width: size, height: size } : undefined;
  const box = size ? "" : "size-full";
  const src = feed ? product.image : (product.motif ?? product.image);
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" style={style} className={`${rounded} ${box} shrink-0 bg-surface-chip object-cover`} />;
  }
  return (
    <span style={style} className={`${rounded} ${box} flex shrink-0 items-center justify-center bg-surface-chip text-ink-muted`}>
      <ShoppingBag02 size={size ? Math.round(size / 2.5) : 40} aria-hidden />
    </span>
  );
}
