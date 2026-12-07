"use client";

import BottomSheet from "@/components/ui/BottomSheet";
import ProductThumb from "@/components/ui/ProductThumb";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/lib/types";
import BeliLink from "./BeliLink";

type Props = { open: boolean; onClose: () => void; products: Product[]; creator: string };

export default function KeranjangSheet({ open, onClose, products, creator }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title={`Keranjang (${products.length})`}>
      <ul className="flex flex-col gap-3">
        {products.map((p) => (
          <li key={p.code} className="flex items-center gap-3">
            <ProductThumb product={p} size={64} rounded="rounded-xl" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="line-clamp-2 text-sm text-ink">{p.name}</span>
              <span className="text-base leading-[1.3] font-bold text-ink">{formatRupiah(p.price)}</span>
              <span className="text-xs text-ink-muted">{p.code}</span>
            </div>
            <BeliLink product={p} creator={creator} size="md" />
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
