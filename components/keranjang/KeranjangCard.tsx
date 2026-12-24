import { formatRupiah } from "@/lib/format";
import type { Product } from "@/lib/types";
import ProductThumb from "@/components/ui/ProductThumb";
import PesanLink from "./PesanLink";

type Props = { products: Product[]; creator: string; onOpenSheet: () => void };

export default function KeranjangCard({ products, creator, onOpenSheet }: Props) {
  const [first] = products;
  if (!first) return null;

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
          <span className="truncate text-sm text-ink">{first.name}</span>
          <span className="flex items-baseline gap-1">
            <span className="text-xs text-regar-orange">Start</span>
            <span className="text-base leading-[1.3] font-bold text-regar-orange">{formatRupiah(first.price)}</span>
          </span>
        </span>
      </button>
      <PesanLink product={first} creator={creator} />
    </div>
  );
}
