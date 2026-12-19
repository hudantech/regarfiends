import { ShoppingCart } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/lib/types";
import ProductThumb from "@/components/ui/ProductThumb";
import PesanLink from "./PesanLink";

type Props = { products: Product[]; creator: string; onOpenSheet: () => void };

export default function KeranjangCard({ products, creator, onOpenSheet }: Props) {
  const [first] = products;
  if (!first) return null;
  const more = products.length - 1;

  return (
    <div className="flex w-full max-w-[280px] items-center gap-2 rounded-xl bg-canvas p-2 shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
      <button
        type="button"
        onClick={onOpenSheet}
        aria-label={`Lihat keranjang, ${products.length} produk`}
        className="flex min-w-0 flex-1 items-center gap-2 text-left"
      >
        <ProductThumb feed product={first} size={48} />
        <span className="flex min-w-0 flex-col">
          <span className="flex items-center gap-1">
            <ShoppingCart size={16} className="shrink-0 text-regar-orange" aria-hidden />
            <span className="truncate text-sm text-ink">{first.name}</span>
          </span>
          <span className="flex items-baseline gap-2">
            <span className="text-base leading-[1.3] font-bold text-ink">{formatRupiah(first.price)}</span>
            {more > 0 && <span className="text-xs text-ink-muted">+{more} produk</span>}
          </span>
        </span>
      </button>
      <PesanLink product={first} creator={creator} />
    </div>
  );
}
