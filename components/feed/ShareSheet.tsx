"use client";

import { useState } from "react";
import { Check, Copy, Film, Share } from "lucide-react";
import BottomSheet from "@/components/ui/BottomSheet";
import { postPath, shareTargets, shareText } from "@/lib/share";
import type { FeedItem } from "@/lib/types";

// Penanda warna tiap platform (tanpa logo resmi).
const MARKS: Record<string, { mark: string; bg: string }> = {
  whatsapp: { mark: "WA", bg: "#25D366" },
  facebook: { mark: "f", bg: "#1877F2" },
  x: { mark: "X", bg: "#000000" },
  telegram: { mark: "TG", bg: "#229ED9" },
  instagram: { mark: "IG", bg: "#E4405F" },
  tiktok: { mark: "TT", bg: "#000000" },
};

const row =
  "flex min-h-14 w-full items-center gap-3 rounded-xl px-1 text-left active:bg-surface-chip";
const icon = "flex size-11 shrink-0 items-center justify-center rounded-full";

type Props = {
  open: boolean;
  onClose: () => void;
  item: FeedItem;
  onShared: () => void;
};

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
        {shareTargets(url, text).map((t) => {
          const mark = (
            <>
              <span
                aria-hidden
                className="flex size-12 items-center justify-center rounded-full text-sm font-bold text-on-media"
                style={{ background: MARKS[t.id].bg }}
              >
                {MARKS[t.id].mark}
              </span>
              <span className="text-xs text-ink">{t.label}</span>
            </>
          );
          const cell = "flex w-16 flex-col items-center gap-1.5 text-center";
          return (
            <li key={t.id} className="shrink-0">
              {t.native ? (
                // Instagram/TikTok: kirim media lewat menu bagikan HP; tanpa itu, salin tautannya.
                <button type="button" onClick={() => (canFiles ? nativeShare(true) : canNative ? nativeShare(false) : copy())} className={cell}>
                  {mark}
                </button>
              ) : (
                <a href={t.href} target="_blank" rel="noopener noreferrer" onClick={onShared} className={cell}>
                  {mark}
                </a>
              )}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col">
        <button type="button" onClick={copy} className={row}>
          <span className={`${icon} bg-surface-chip text-ink`}>
            {copied ? (
              <Check size={20} aria-hidden />
            ) : (
              <Copy size={20} aria-hidden />
            )}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-semibold text-ink">
              {copied ? "Tautan disalin" : "Salin tautan"}
            </span>
            <span className="truncate text-xs text-ink-muted">{url}</span>
          </span>
        </button>
        {canFiles && (
          <button
            type="button"
            onClick={() => nativeShare(true)}
            className={row}
          >
            <span className={`${icon} bg-regar-orange/15 text-regar-orange`}>
              <Film size={20} aria-hidden />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold text-ink">
                {item.media.kind === "video"
                  ? "Kirim videonya"
                  : "Kirim fotonya"}
              </span>
              <span className="text-xs text-ink-muted">
                Posting ulang ke Instagram, TikTok, atau aplikasi lain
              </span>
            </span>
          </button>
        )}
        {canNative && (
          <button
            type="button"
            onClick={() => nativeShare(false)}
            className={row}
          >
            <span className={`${icon} bg-surface-chip text-ink`}>
              <Share size={20} aria-hidden />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold text-ink">
                Aplikasi lainnya
              </span>
              <span className="text-xs text-ink-muted">
                Buka menu bagikan HP
              </span>
            </span>
          </button>
        )}
      </div>

      {status && (
        <p role="status" className="text-xs text-ink-muted">
          {status}
        </p>
      )}
    </div>
  );
}
