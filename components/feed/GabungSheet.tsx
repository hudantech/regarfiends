"use client";

import Link from "next/link";
import { ChevronRight, Compass, MessageCircleHeart, Route } from "lucide-react";
import BottomSheet from "@/components/ui/BottomSheet";
import { titenChatUrl } from "@/lib/links";

const row = "flex min-h-16 items-center gap-3 rounded-xl px-1 text-left active:bg-surface-chip";
const icon = "flex size-11 shrink-0 items-center justify-center rounded-full";

function Body({ title, desc }: { title: string; desc: string }) {
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-semibold text-ink">{title}</span>
        <span className="text-xs text-ink-muted">{desc}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-ink-muted" aria-hidden />
    </>
  );
}

/** Action button utama Reels: daftar kreator, jelajahi beranda, perjalanan kreator. */
export default function GabungSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  function explore() {
    onClose();
    document.querySelector("[data-feed-scroller]")?.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Gabung Regarfriends">
      <ul className="flex flex-col gap-1">
        <li>
          <a href={titenChatUrl()} target="_blank" rel="noopener noreferrer" onClick={onClose} className={row}>
            <span className={`${icon} bg-regar-orange text-on-media`}>
              <MessageCircleHeart size={22} aria-hidden />
            </span>
            <Body title="Mau daftar kreator" desc="Daftar lewat chat TITEN AI, cuma beberapa menit." />
          </a>
        </li>
        <li>
          <Link href="/" onClick={explore} className={row}>
            <span className={`${icon} bg-surface-chip text-ink`}>
              <Compass size={22} aria-hidden />
            </span>
            <Body title="Jelajahi Regarfriends" desc="Tonton cerita kreator Regar lainnya." />
          </Link>
        </li>
        <li>
          <Link href="/perjalanan-kreator" onClick={onClose} className={row}>
            <span className={`${icon} bg-surface-chip text-ink`}>
              <Route size={22} aria-hidden />
            </span>
            <Body title="Perjalanan kreator" desc="Dari konten pertama sampai komisi pertamamu." />
          </Link>
        </li>
      </ul>
    </BottomSheet>
  );
}
