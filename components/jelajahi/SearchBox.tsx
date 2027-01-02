"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SearchLg } from "@untitledui-pro/icons/line";

/** Kolom cari Jelajahi: mengetik tidak menyaring apa pun; tekan Cari untuk pindah ke halaman hasil. */
export default function SearchBox({ defaultValue = "", tab }: { defaultValue?: string; tab?: "akun" }) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const q = value.trim();

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q) router.push(`/jelajahi/cari?q=${encodeURIComponent(q)}${tab ? `&tab=${tab}` : ""}`);
      }}
      className="flex h-11 items-center gap-2 rounded-xl bg-surface-chip pr-1 pl-3 ring-regar-orange focus-within:bg-canvas focus-within:ring-1"
    >
      <SearchLg size={20} className="shrink-0 text-ink-muted" aria-hidden />
      <input
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Cari konten atau #tagar"
        aria-label="Cari konten"
        className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
      />
      {q && (
        <button type="submit" className="min-h-9 shrink-0 rounded-md px-3 text-sm font-semibold text-regar-orange">
          Cari
        </button>
      )}
    </form>
  );
}
