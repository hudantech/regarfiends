"use client";

import { useState } from "react";
import { ArrowLeft, ChevronRight, File06 } from "@untitledui-pro/icons/line";
import BottomSheet from "@/components/ui/BottomSheet";
import ProductThumb from "@/components/ui/ProductThumb";
import { productSpecs } from "@/lib/data/specs";
import { formatRupiah } from "@/lib/format";
import { titenProductUrl } from "@/lib/links";
import type { Product } from "@/lib/types";
import PesanLink from "./PesanLink";

type Props = { open: boolean; onClose: () => void; products: Product[]; creator: string };

/** Produk diklik: ringkasan spesifikasi + dua aksi (Detail spesifikasi di TITEN AI, Pesan di RegarMarket). */
function ProductDetail({ product, creator }: { product: Product; creator: string }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <ProductThumb feed product={product} size={72} rounded="rounded-xl" />
        <div className="flex min-w-0 flex-col">
          <span className="line-clamp-2 text-sm text-ink">{product.name}</span>
          <span className="text-base leading-[1.3] font-bold text-ink">{formatRupiah(product.price)}</span>
          <span className="text-xs text-ink-muted">{product.code}</span>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-surface-chip p-3">
        {productSpecs(product)
          .slice(0, 4)
          .map((s) => (
            <div key={s.label} className="flex flex-col">
              <dt className="text-xs text-ink-muted">{s.label}</dt>
              <dd className="text-sm font-medium text-ink">{s.value}</dd>
            </div>
          ))}
      </dl>
      <div className="flex gap-2">
        <a
          href={titenProductUrl(product.code)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full border border-hairline px-4 text-sm font-semibold text-ink"
        >
          <File06 size={18} aria-hidden />
          Detail spesifikasi
        </a>
        <PesanLink product={product} creator={creator} size="lg" />
      </div>
    </div>
  );
}

export default function KeranjangSheet({ open, onClose, products, creator }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const single = products.length === 1 ? products[0] : undefined;
  const chosen = single ?? products.find((p) => p.code === picked);
  const close = () => {
    setPicked(null);
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={close} title={single ? single.name : `Keranjang (${products.length})`}>
      {chosen ? (
        <div className="flex flex-col gap-3">
          {!single && (
            <button
              type="button"
              onClick={() => setPicked(null)}
              aria-label="Kembali ke daftar produk"
              className="-ml-1 flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-ink"
            >
              <ArrowLeft size={18} aria-hidden />
              Semua produk
            </button>
          )}
          <ProductDetail product={chosen} creator={creator} />
        </div>
      ) : (
        <ul className="flex flex-col gap-1">
          {products.map((p) => (
            <li key={p.code}>
              <button type="button" onClick={() => setPicked(p.code)} className="flex min-h-16 w-full items-center gap-3 text-left">
                <ProductThumb feed product={p} size={64} rounded="rounded-xl" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="line-clamp-2 text-sm text-ink">{p.name}</span>
                  <span className="text-base leading-[1.3] font-bold text-ink">{formatRupiah(p.price)}</span>
                </span>
                <ChevronRight size={20} className="shrink-0 text-ink-muted" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </BottomSheet>
  );
}
