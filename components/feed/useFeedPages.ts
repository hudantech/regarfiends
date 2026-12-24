"use client";

import { useRef, useState } from "react";
import type { FeedTab } from "@/components/nav/FeedTopBar";
import type { FeedItem, FeedPage, FeedTab as ApiTab } from "@/lib/types";

const API_TAB: Record<FeedTab, ApiTab> = { Friends: "teman", Following: "mengikuti", Untukmu: "untukmu" };
type Page = { items: FeedItem[]; cursor: string | null };

function append(current: FeedItem[], more: FeedItem[]): FeedItem[] {
  const seen = new Set(current.map((p) => p.id));
  return [...current, ...more.filter((p) => !seen.has(p.id))];
}

async function fetchPage(tab: FeedTab, cursor?: string): Promise<Page> {
  const res = await fetch(`/api/feed?${new URLSearchParams({ tab: API_TAB[tab], ...(cursor ? { cursor } : {}) })}`);
  if (!res.ok) throw new Error("Feed gagal dimuat");
  const page: FeedPage = await res.json();
  return { items: page.items, cursor: page.nextCursor ?? null };
}

const TABS = Object.keys(API_TAB) as FeedTab[];
const perTab = <T,>(isi: (t: FeedTab) => T) => Object.fromEntries(TABS.map((t) => [t, isi(t)])) as Record<FeedTab, T>;

/** Isi ketiga tab, dimuat bertahap dari backend. Tanpa `cursors` (data dummy) isinya tetap `initial`. */
export function useFeedPages(initial: Record<FeedTab, FeedItem[]>, cursors?: Record<FeedTab, string | null>) {
  const awal = (t: FeedTab): Page => ({ items: initial[t], cursor: cursors?.[t] ?? null });
  const [source, setSource] = useState(initial.Untukmu);
  const [pages, setPages] = useState(() => perTab(awal));
  // Server mengirim ulang feed (mis. setelah masuk): perbarui, tapi pertahankan Untukmu yang sudah dimuat
  // sesudahnya supaya posisi gulir tidak hilang.
  if (source !== initial.Untukmu) {
    setSource(initial.Untukmu);
    setPages((p) => {
      const { items, cursor } = p.Untukmu;
      const baru = awal("Untukmu");
      return { ...perTab(awal), Untukmu: { items: append(baru.items, items), cursor: items.length > source.length ? cursor : baru.cursor } };
    });
  }
  const loading = useRef(new Set<FeedTab>());

  /** Tanpa cursor: ambil ulang tab dari awal. Gagal: isi yang ada dibiarkan. */
  async function load(t: FeedTab, cursor?: string) {
    if (loading.current.has(t)) return;
    loading.current.add(t);
    try {
      const page = await fetchPage(t, cursor);
      setPages((p) => ({ ...p, [t]: { items: cursor ? append(p[t].items, page.items) : page.items, cursor: page.cursor } }));
    } catch (error) {
      console.error(error);
    } finally {
      loading.current.delete(t);
    }
  }

  return {
    feeds: cursors ? perTab((t) => pages[t].items) : initial,
    reload: (t: FeedTab) => {
      if (cursors) void load(t);
    },
    loadNext: (t: FeedTab) => {
      const { cursor } = pages[t];
      if (cursor) void load(t, cursor);
    },
  };
}
