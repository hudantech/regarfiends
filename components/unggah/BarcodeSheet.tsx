"use client";

import { useState } from "react";
import BottomSheet from "@/components/ui/BottomSheet";

type FormProps = {
  description: string;
  /** Membaca kode barcode packing; false bila tidak dikenali. */
  onRead: (code: string) => boolean;
  /** Setelah kode dikenali. */
  onDone?: () => void;
  autoFocus?: boolean;
};

/** Isian kode barcode packing secara manual (ketik kode pada label). */
export function CodeForm({ description, onRead, onDone, autoFocus }: FormProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (onRead(code)) {
          setError(false);
          onDone?.();
        } else setError(true);
      }}
    >
      <p className="text-sm text-ink-muted">{description}</p>
      <input
        value={code}
        autoFocus={autoFocus}
        onChange={(e) => {
          setCode(e.target.value);
          setError(false);
        }}
        placeholder="Kode barcode produk/packing"
        aria-label="Kode barcode produk/packing"
        className="h-11 w-full rounded-xl border border-hairline bg-canvas px-3 text-sm text-ink uppercase outline-none placeholder:normal-case focus:border-regar-orange"
      />
      {error && (
        <p role="alert" className="text-xs text-like-red">
          Kode tidak dikenali. Periksa lagi kode pada packing.
        </p>
      )}
      <button type="submit" className="min-h-11 rounded-full bg-ink text-sm font-semibold text-on-media">
        Baca kode
      </button>
    </form>
  );
}

type Props = Omit<FormProps, "onDone" | "autoFocus"> & { open: boolean; onClose: () => void; title: string };

/** Sheet isian kode barcode packing (dipakai Keranjang belanja). */
export default function BarcodeSheet({ open, onClose, title, description, onRead }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <CodeForm description={description} onRead={onRead} onDone={onClose} />
    </BottomSheet>
  );
}
