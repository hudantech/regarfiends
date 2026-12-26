"use client";

import { useState } from "react";
import { Check, Copy01, DotsHorizontal } from "@untitledui-pro/icons/line";
import BottomSheet from "@/components/ui/BottomSheet";
import BrandIcon, { type BrandId } from "@/components/feed/BrandIcon";
import { postPath, shareTargets, shareText } from "@/lib/share";
import type { FeedItem } from "@/lib/types";

// Logo tiap platform di atas lingkaran warnanya. Facebook: logonya sendiri sudah berbentuk lingkaran.
const MARKS: Record<BrandId, { bg: string; fg: string; size: number }> = {
  whatsapp: { bg: "#25D366", fg: "#fff", size: 26 },
  instagram: { bg: "linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)", fg: "#fff", size: 24 },
  tiktok: { bg: "#010101", fg: "#fff", size: 22 },
  facebook: { bg: "transparent", fg: "#1877F2", size: 48 },
};

const row =
  "flex min-h-14 w-full items-center gap-3 rounded-xl px-1 text-left active:bg-surface-chip";
const icon = "flex size-11 shrink-0 items-center justify-center rounded-full";
// Pilihan setelah klik platform: App / Lainnya.
const choice = "flex w-16 flex-col items-center gap-1.5 text-center";
const choiceBox =
  "flex size-16 items-center justify-center rounded-xl border-[1.5px] border-regar-orange bg-canvas active:bg-regar-orange/5";

type Props = {
  open: boolean;
  onClose: () => void;
  item: FeedItem;
  onShared: () => void;
};

/** Baris platform, berurutan. Tiap platform saat diklik memunculkan pilihannya: App (kecuali TikTok) dan Lainnya. */
const PLATFORMS: { id: BrandId; label: string }[] = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "facebook", label: "Facebook" },
];

/** Instagram tidak punya tautan bagikan web: App menyalin tautan lalu membuka Instagram. */
const INSTAGRAM_SITE = "https://www.instagram.com/";

/** Warna logo di kotak App. */
const APP_ICON: Partial<Record<BrandId, string>> = {
  whatsapp: "text-[#25D366]",
  facebook: "text-[#1877F2]",
};

function Mark({ id }: { id: string }) {
  const m = MARKS[id as BrandId];
  return (
    <span aria-hidden className="flex size-12 items-center justify-center rounded-full" style={{ background: m.bg, color: m.fg }}>
      <BrandIcon id={id as BrandId} size={m.size} />
    </span>
  );
}

/** Berkas media konten untuk dikirim ke aplikasi lain (Instagram, TikTok, dll.) lewat menu bagikan HP. */
async function mediaFile(item: FeedItem): Promise<File> {
  const src =
    item.media.kind === "video" ? item.media.src : item.media.images[0];
  const blob = await (await fetch(src)).blob();
  const ext =
    blob.type.split("/")[1]?.split(";")[0] ||
    (item.media.kind === "video" ? "mp4" : "jpg");
  return new File([blob], `regarfriends-${item.id}.${ext}`, {
    type: blob.type,
  });
}

export default function ShareSheet({ open, onClose, item, onShared }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Bagikan">
      <ShareBody item={item} onClose={onClose} onShared={onShared} />
    </BottomSheet>
  );
}

/** Hanya dirender saat sheet terbuka (di klien), jadi kemampuan browser bisa dibaca langsung. */
function ShareBody({ item, onClose, onShared }: Omit<Props, "open">) {
  const [url] = useState(() =>
    new URL(postPath(item.id), window.location.origin).toString(),
  );
  const [canNative] = useState(() => typeof navigator.share === "function");
  const [canFiles] = useState(() => {
    const probe = new File([""], "x", {
      type: item.media.kind === "video" ? "video/mp4" : "image/jpeg",
    });
    return (
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [probe] })
    );
  });
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState<BrandId | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const text = shareText(item.title, item.caption, item.creator.username);

  async function nativeShare(withFile: boolean) {
    try {
      if (withFile) {
        setStatus("Menyiapkan berkas…");
        const file = await mediaFile(item);
        await navigator.share({
          files: [file],
          title: text,
          text: `${text} ${url}`,
        });
      } else {
        await navigator.share({ title: text, text, url });
      }
      onShared();
      onClose();
    } catch (e) {
      // Dibatalkan pengguna: diam saja.
      if ((e as Error).name !== "AbortError")
        setStatus("Belum bisa membagikan. Coba salin tautan.");
      else setStatus(null);
    }
  }

  /** Instagram › App: salin tautan lalu buka Instagram (di HP, situsnya membuka aplikasi). */
  async function openInstagram() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setStatus("Tautan disalin. Tempel di Instagram.");
    } catch {
      setStatus(`Salin tautan ini lalu tempel di Instagram: ${url}`);
    }
    onShared();
    window.open(INSTAGRAM_SITE, "_blank", "noopener,noreferrer");
  }

  /** Pilihan "Lainnya": menu bagikan HP (mis. WhatsApp Business, Story, DM); tanpa itu, salin tautan. */
  async function shareOther(label: string) {
    if (canFiles) return nativeShare(true);
    if (canNative) return nativeShare(false);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setStatus(`Tautan disalin. Tempel di ${label}.`);
      onShared();
    } catch {
      setStatus(`Salin tautan ini lalu tempel di ${label}: ${url}`);
    }
  }

  /** Tautan bagikan web (WhatsApp, Facebook) untuk pilihan App. */
  const webHref = Object.fromEntries(shareTargets(url, text).map((t) => [t.id, t.href]));
  const active = PLATFORMS.find((p) => p.id === expanded);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onShared();
    } catch {
      setStatus("Tautan belum tersalin. Salin manual: " + url);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ul
        aria-label="Bagikan ke"
        className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4"
      >
        {PLATFORMS.map((p) => (
          <li key={p.id} className="shrink-0">
            <button type="button" aria-expanded={expanded === p.id} aria-controls={`bagikan-${p.id}`} onClick={() => setExpanded((v) => (v === p.id ? null : p.id))} className="flex w-16 flex-col items-center gap-1.5 text-center">
              <Mark id={p.id} />
              <span className="text-xs text-ink">{p.label}</span>
            </button>
          </li>
        ))}
      </ul>

      {active && (
        <div id={`bagikan-${active.id}`} role="group" aria-label={`Bagikan lewat ${active.label}`} className="flex gap-4">
          {webHref[active.id] ? (
            <a href={webHref[active.id]} target="_blank" rel="noopener noreferrer" onClick={onShared} className={choice}>
              <span className={choiceBox}>
                <BrandIcon id={active.id} size={30} className={APP_ICON[active.id]} />
              </span>
              <span className="text-xs text-ink">App</span>
            </a>
          ) : active.id === "instagram" ? (
            <button type="button" onClick={openInstagram} className={choice}>
              <span className={choiceBox}>
                <BrandIcon id="instagram" size={30} brandGradient />
              </span>
              <span className="text-xs text-ink">App</span>
            </button>
          ) : null}
          <button type="button" onClick={() => shareOther(active.label)} className={choice}>
            <span className={choiceBox}>
              <DotsHorizontal size={24} aria-hidden className="text-ink" />
            </span>
            <span className="text-xs text-ink">Lainnya</span>
          </button>
        </div>
      )}

      <div className="flex flex-col">
        <button type="button" onClick={copy} className={row}>
          <span className={`${icon} bg-surface-chip text-ink`}>
            {copied ? (
              <Check size={20} aria-hidden />
            ) : (
              <Copy01 size={20} aria-hidden />
            )}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-semibold text-ink">
              {copied ? "Tautan disalin" : "Salin tautan"}
            </span>
            <span className="truncate text-xs text-ink-muted">{url}</span>
          </span>
        </button>
      </div>

      {status && (
        <p role="status" className="text-xs text-ink-muted">
          {status}
        </p>
      )}
    </div>
  );
}
