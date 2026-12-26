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
  expect(Object.keys(t)).toEqual(["whatsapp", "facebook"]);
});

test("Bagikan opens the sheet with platforms and a copyable link", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  render(<ActionRail item={video} />);
  await userEvent.click(screen.getByRole("button", { name: "Bagikan" }));
  const sheet = within(screen.getByRole("dialog", { name: "Bagikan" }));
  const waBtn = sheet.getByRole("button", { name: /WhatsApp/ });
  expect(waBtn).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(waBtn);
  expect(waBtn).toHaveAttribute("aria-expanded", "true");
  const choices = within(sheet.getByRole("group", { name: "Bagikan lewat WhatsApp" }));
  const wa = choices.getByRole("link", { name: "App" });
  expect(choices.getByRole("button", { name: "Lainnya" })).toBeInTheDocument();
  expect(wa).toHaveAttribute("target", "_blank");
  expect(wa.getAttribute("href")).toMatch(/^https:\/\/wa\.me\//);
  expect(wa.getAttribute("href")).toContain(encodeURIComponent("/p/post-1"));
  // Di bawah baris platform hanya ada Salin tautan.
  expect(sheet.queryByRole("button", { name: /Aplikasi lainnya/ })).toBeNull();
  expect(sheet.queryByRole("button", { name: /Kirim videonya|Kirim fotonya/ })).toBeNull();
  await userEvent.click(sheet.getByRole("button", { name: /Salin tautan/ }));
  expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/p/post-1`);
  expect(sheet.getByText("Tautan disalin")).toBeInTheDocument();
});

test("the platforms are WhatsApp, Instagram, TikTok, Facebook", async () => {
  render(<ShareSheet open item={video} onClose={vi.fn()} onShared={vi.fn()} />);
  const names = within(screen.getByRole("list", { name: "Bagikan ke" }))
    .getAllByRole("listitem")
    .map((li) => li.textContent);
  expect(names).toEqual(["WhatsApp", "Instagram", "TikTok", "Facebook"]);
});

test("Instagram › App copies the link and opens Instagram; TikTok only offers Lainnya", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  const open = vi.spyOn(window, "open").mockReturnValue(null);
  const onShared = vi.fn();
  render(<ShareSheet open item={video} onClose={vi.fn()} onShared={onShared} />);
  const ig = screen.getByRole("button", { name: "Instagram" });
  await userEvent.click(ig);
  expect(ig).toHaveAttribute("aria-expanded", "true");
  const choices = within(screen.getByRole("group", { name: "Bagikan lewat Instagram" }));
  expect(choices.getByRole("button", { name: "Lainnya" })).toBeInTheDocument();
  await userEvent.click(choices.getByRole("button", { name: "App" }));
  expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/p/post-1`);
  expect(open).toHaveBeenCalledWith("https://www.instagram.com/", "_blank", "noopener,noreferrer");
  expect(screen.getByRole("status")).toHaveTextContent("Tautan disalin. Tempel di Instagram.");

  await userEvent.click(screen.getByRole("button", { name: "TikTok" }));
  const tt = within(screen.getByRole("group", { name: "Bagikan lewat TikTok" }));
  expect(tt.queryByRole("button", { name: "App" })).toBeNull();
  await userEvent.click(tt.getByRole("button", { name: "Lainnya" }));
  expect(screen.getByRole("status")).toHaveTextContent("Tautan disalin. Tempel di TikTok.");
  expect(open).toHaveBeenCalledTimes(1);
  expect(onShared).toHaveBeenCalledTimes(2);
  open.mockRestore();
});

test("on phones Instagram › Lainnya and TikTok › Lainnya send the media file through the share menu", async () => {
  const share = vi.fn().mockResolvedValue(undefined);
  Object.assign(navigator, { share, canShare: () => true });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ blob: async () => new Blob(["x"], { type: "image/jpeg" }) }));
  const onShared = vi.fn();
  const onClose = vi.fn();
  render(<ShareSheet open item={carousel} onClose={onClose} onShared={onShared} />);
  expect(screen.queryByRole("button", { name: /Aplikasi lainnya|Kirim fotonya/ })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Instagram" }));
  await userEvent.click(screen.getByRole("button", { name: "Lainnya" }));
  const files = share.mock.calls[0][0].files as File[];
  expect(files[0].name).toBe("regarfriends-post-2.jpeg");
  expect(share.mock.calls[0][0].text).toContain(`${window.location.origin}/p/post-2`);
  await userEvent.click(screen.getByRole("button", { name: "TikTok" }));
  await userEvent.click(screen.getByRole("button", { name: "Lainnya" }));
  expect(share).toHaveBeenCalledTimes(2);
  expect(onShared).toHaveBeenCalledTimes(2);
});

test("Facebook offers App (the sharer link) and Lainnya", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  const onShared = vi.fn();
  render(<ShareSheet open item={video} onClose={vi.fn()} onShared={onShared} />);
  const fb = screen.getByRole("button", { name: "Facebook" });
  await userEvent.click(fb);
  expect(fb).toHaveAttribute("aria-expanded", "true");
  const choices = within(screen.getByRole("group", { name: "Bagikan lewat Facebook" }));
  const app = choices.getByRole("link", { name: "App" });
  expect(app).toHaveAttribute("target", "_blank");
  expect(app.getAttribute("href")).toContain("facebook.com/sharer/sharer.php?u=" + encodeURIComponent(`${window.location.origin}/p/post-1`));
  await userEvent.click(choices.getByRole("button", { name: "Lainnya" }));
  expect(screen.getByRole("status")).toHaveTextContent("Tautan disalin. Tempel di Facebook.");
  expect(onShared).toHaveBeenCalledTimes(1);
});

test("WhatsApp › Lainnya opens the phone share menu, or copies the link without one", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  const onShared = vi.fn();
  const { unmount } = render(<ShareSheet open item={video} onClose={vi.fn()} onShared={onShared} />);
  await userEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
  // Membuka WhatsApp menutup pilihan Instagram, dan sebaliknya.
  await userEvent.click(screen.getByRole("button", { name: "Instagram" }));
  expect(screen.queryByRole("group", { name: "Bagikan lewat WhatsApp" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
  expect(screen.queryByRole("group", { name: "Bagikan lewat Instagram" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Lainnya" }));
  expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/p/post-1`);
  expect(screen.getByRole("status")).toHaveTextContent("Tautan disalin. Tempel di WhatsApp.");
  unmount();

  const share = vi.fn().mockResolvedValue(undefined);
  Object.assign(navigator, { share });
  render(<ShareSheet open item={video} onClose={vi.fn()} onShared={onShared} />);
  await userEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
  await userEvent.click(screen.getByRole("button", { name: "Lainnya" }));
  expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: `${window.location.origin}/p/post-1` }));
  expect(onShared).toHaveBeenCalledTimes(2);
});

test("a shared post page carries Open Graph preview data", async () => {
  const meta = await generateMetadata({ params: Promise.resolve({ id: "post-2" }) } as never);
  expect(meta.openGraph).toMatchObject({ url: "/p/post-2", images: [{ url: "/media/nataru-1.jpeg" }] });
  expect(String(meta.description)).toContain("Toser Dvn · Rp138.663");
  expect(await generateMetadata({ params: Promise.resolve({ id: "tidak-ada" }) } as never)).toEqual({});
});
