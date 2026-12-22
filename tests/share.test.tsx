import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, expect, test, vi } from "vitest";
import ActionRail from "@/components/feed/ActionRail";
import ShareSheet from "@/components/feed/ShareSheet";
import { generateMetadata } from "@/app/(app)/p/[id]/page";
import { getFeed } from "@/lib/data";
import { postPath, shareTargets } from "@/lib/share";
import type { FeedItem } from "@/lib/types";

let video: FeedItem;
let carousel: FeedItem;
beforeAll(async () => {
  [video, carousel] = await getFeed();
});
afterEach(() => {
  vi.unstubAllGlobals();
  // @ts-expect-error dibersihkan antar test
  delete navigator.share;
  // @ts-expect-error dibersihkan antar test
  delete navigator.canShare;
});

test("server posts get their own page; posts made in this browser go to the feed", () => {
  expect(postPath("post-1")).toBe("/p/post-1");
  expect(postPath("rf-123")).toBe("/#rf-123");
});

test("web share targets are plain links with the url and text encoded", () => {
  const t = Object.fromEntries(shareTargets("https://rf.id/p/post-1", "Halo & hai").map((x) => [x.id, x.href]));
  expect(t.whatsapp).toBe("https://wa.me/?text=Halo%20%26%20hai%20https%3A%2F%2Frf.id%2Fp%2Fpost-1");
  expect(t.facebook).toContain("sharer.php?u=https%3A%2F%2Frf.id%2Fp%2Fpost-1");
  expect(t.x).toContain("x.com/intent/post?text=Halo%20%26%20hai&url=");
  expect(t.telegram).toContain("t.me/share/url?url=");
  expect(t.linkedin).toBeUndefined();
});

test("the front row follows WhatsApp, Instagram, TikTok, Facebook, Telegram, X", () => {
  const targets = shareTargets("https://rf.id/p/post-1", "Halo");
  expect(targets.map((x) => x.label)).toEqual(["WhatsApp", "Instagram", "TikTok", "Facebook", "Telegram", "X"]);
  expect(targets.filter((x) => x.native).map((x) => x.id)).toEqual(["instagram", "tiktok"]);
});

test("Bagikan opens the sheet with platforms and a copyable link", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  render(<ActionRail item={video} />);
  await userEvent.click(screen.getByRole("button", { name: "Bagikan" }));
  const sheet = within(screen.getByRole("dialog", { name: "Bagikan" }));
  const wa = sheet.getByRole("link", { name: /WhatsApp/ });
  expect(wa).toHaveAttribute("target", "_blank");
  expect(wa.getAttribute("href")).toContain(encodeURIComponent("/p/post-1"));
  // Tanpa Web Share API (mis. desktop), tombol menu bagikan HP tidak ditampilkan.
  expect(sheet.queryByRole("button", { name: /Aplikasi lainnya/ })).toBeNull();
  expect(sheet.queryByRole("button", { name: /Kirim videonya/ })).toBeNull();
  await userEvent.click(sheet.getByRole("button", { name: /Salin tautan/ }));
  expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/p/post-1`);
  expect(sheet.getByText("Tautan disalin")).toBeInTheDocument();
});

test("on phones the native share menu sends the link or the media file", async () => {
  const share = vi.fn().mockResolvedValue(undefined);
  Object.assign(navigator, { share, canShare: () => true });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ blob: async () => new Blob(["x"], { type: "image/jpeg" }) }));
  const onShared = vi.fn();
  const onClose = vi.fn();
  render(<ShareSheet open item={carousel} onClose={onClose} onShared={onShared} />);
  await userEvent.click(screen.getByRole("button", { name: /Aplikasi lainnya/ }));
  expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: `${window.location.origin}/p/post-2` }));
  await userEvent.click(screen.getByRole("button", { name: /Kirim fotonya/ }));
  const files = share.mock.calls[1][0].files as File[];
  expect(files[0].name).toBe("regarfriends-post-2.jpeg");
  expect(onShared).toHaveBeenCalledTimes(2);
});

test("Instagram and TikTok send the media through the phone's share menu", async () => {
  const share = vi.fn().mockResolvedValue(undefined);
  Object.assign(navigator, { share, canShare: () => true });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ blob: async () => new Blob(["x"], { type: "image/jpeg" }) }));
  render(<ShareSheet open item={carousel} onClose={() => {}} onShared={() => {}} />);
  await userEvent.click(screen.getByRole("button", { name: "Instagram" }));
  expect((share.mock.calls[0][0].files as File[])[0].name).toBe("regarfriends-post-2.jpeg");
});

test("a shared post page carries Open Graph preview data", async () => {
  const meta = await generateMetadata({ params: Promise.resolve({ id: "post-2" }) } as never);
  expect(meta.openGraph).toMatchObject({ url: "/p/post-2", images: [{ url: "/media/nataru-1.jpeg" }] });
  expect(String(meta.description)).toContain("Kemeja Nataru Maroon · Rp149.999");
  expect(await generateMetadata({ params: Promise.resolve({ id: "tidak-ada" }) } as never)).toEqual({});
});
