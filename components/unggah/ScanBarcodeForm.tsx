"use client";

import { useState } from "react";

/** Isi sheet "Pindai barcode packing": baca kode dari label produk atau packing pesanan. */
export default function ScanBarcodeForm({ onReadCode }: { onReadCode: (code: string) => boolean }) {
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setCodeError(!onReadCode(code));
      }}
    >
      <p className="text-sm text-ink-muted">Kode tertera pada label produk atau packing pesananmu. Produk dan PO terisi otomatis.</p>
      <input
        value={code}
        onChange={(e) => {
          setCode(e.target.value);
          setCodeError(false);
        }}
        placeholder="Kode barcode produk/packing"
        aria-label="Kode barcode produk/packing"
        className="h-11 w-full rounded-xl border border-hairline bg-canvas px-3 text-sm text-ink uppercase outline-none placeholder:normal-case focus:border-regar-orange"
      />
      {codeError && (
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
