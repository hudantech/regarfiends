"use client";

import { useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { X, type LucideIcon } from "lucide-react";

const SIZE = 72;
const MARGIN = 8;
/** Gerak di bawah ini dianggap ketukan, bukan geser. */
const TAP_PX = 6;

type Pos = { x: number; y: number };

type Props = {
  href: string;
  label: string;
  Icon: LucideIcon;
  /** Tujuan di luar Regarfriends: dibuka di tab baru. */
  external?: boolean;
};

/**
 * Badge melayang di feed (Tanya TITEN di Beranda, Peluang Kreator di front page): bisa digeser ke mana saja,
 * lalu menempel ke tepi kiri/kanan terdekat saat dilepas. Ketuk untuk membuka tujuannya.
 */
export default function FloatingBadge({ href, label, Icon, external = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startX: number; startY: number; origin: Pos; moved: boolean } | null>(null);
  const movedRef = useRef(false);
  const [pos, setPos] = useState<Pos | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  function bounds() {
    const parent = ref.current?.offsetParent as HTMLElement | null;
    return { w: parent?.clientWidth ?? 0, h: parent?.clientHeight ?? 0 };
  }

  function clamp(p: Pos): Pos {
    const { w, h } = bounds();
    const maxX = Math.max(MARGIN, w - SIZE - MARGIN);
    const maxY = Math.max(MARGIN, h - SIZE - MARGIN);
    return { x: Math.min(Math.max(p.x, MARGIN), maxX), y: Math.min(Math.max(p.y, MARGIN), maxY) };
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("[data-bubble-close]")) return;
    const el = ref.current;
    if (!el) return;
    el.setPointerCapture?.(e.pointerId);
    drag.current = { startX: e.clientX, startY: e.clientY, origin: { x: el.offsetLeft, y: el.offsetTop }, moved: false };
    movedRef.current = false;
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < TAP_PX) return;
    d.moved = true;
    movedRef.current = true;
    setDragging(true);
    setPos(clamp({ x: d.origin.x + dx, y: d.origin.y + dy }));
  }

  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d?.moved) return;
    // Menempel ke tepi terdekat, seperti tombol promo di aplikasi belanja.
    setPos((p) => {
      if (!p) return p;
      const { w } = bounds();
      const x = p.x + SIZE / 2 < w / 2 ? MARGIN : Math.max(MARGIN, w - SIZE - MARGIN);
      return { x, y: p.y };
    });
  }

  // Mulai di kiri: tepi kanan dipakai tombol Suka, Komentar, dan lainnya.
  const style = pos ? { left: pos.x, top: pos.y } : { left: MARGIN, top: "40%" };

  return (
    <div
      ref={ref}
      data-testid="floating-badge"
      style={{ ...style, width: SIZE, height: SIZE }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`absolute z-30 touch-none select-none ${dragging ? "" : "transition-[left,top] duration-200 ease-out"}`}
    >
      <Link
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        draggable={false}
        onClick={(e) => {
          // Habis digeser: jangan ikut membuka halaman.
          if (movedRef.current) e.preventDefault();
          movedRef.current = false;
        }}
        className="flex size-full flex-col items-center justify-center gap-0.5 rounded-2xl bg-regar-orange text-center text-on-media shadow-[0_6px_20px_rgba(0,0,0,0.3)] active:bg-regar-orange-pressed"
      >
        <Icon size={24} aria-hidden />
        <span className="px-1 text-[10px] leading-tight font-semibold">{label}</span>
      </Link>
      <button
        type="button"
        data-bubble-close
        aria-label={`Tutup ${label}`}
        onClick={() => setHidden(true)}
        className="absolute -top-3 -right-3 flex size-8 items-center justify-center"
      >
        <span className="flex size-5 items-center justify-center rounded-full bg-ink/70 text-on-media">
          <X size={12} strokeWidth={3} aria-hidden />
        </span>
      </button>
    </div>
  );
}
