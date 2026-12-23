import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, expect, test } from "vitest";
import ActionRail from "@/components/feed/ActionRail";
import { getFeed } from "@/lib/data";
import { setSignedIn } from "@/lib/session-client";
import type { FeedItem } from "@/lib/types";

let item: FeedItem;
beforeAll(async () => {
  item = (await getFeed())[0];
});
beforeEach(() => {
  setSignedIn(false);
});

test.each([
  ["Ikuti dimas.mancing", "Masuk untuk mengikuti kreator"],
  ["Suka", "Masuk untuk menyukai konten"],
  ["Komentar", "Masuk untuk berkomentar"],
  ["Simpan", "Masuk untuk menyimpan konten"],
])("signed out: %s asks to sign in instead of acting", async (button, sheetTitle) => {
  const u = userEvent.setup();
  render(<ActionRail item={item} />);
  await u.click(screen.getByRole("button", { name: button }));
  const sheet = screen.getByRole("dialog", { name: sheetTitle });
  // Prototipe: Masuk langsung membuat sesi (bukan pindah ke situs lain).
  expect(within(sheet).getByRole("button", { name: "Masuk" })).toHaveAttribute("type", "submit");
  const daftar = within(sheet).getByRole("link", { name: "Daftar" });
  expect(daftar).toHaveAttribute("href", "https://regarmarket.id/auth/register");
  expect(daftar).toHaveAttribute("target", "_blank");
  // Hanya "Daftar di RegarMarket" yang bisa diklik, bukan seluruh kalimat.
  expect(daftar).not.toHaveTextContent("Belum punya akun");
  // Aksinya tidak dijalankan.
  expect(screen.queryByRole("button", { name: /Batal suka|Batal simpan|Berhenti mengikuti/ })).toBeNull();
});

test("signed out: Bagikan and Gabung stay open to everyone", async () => {
  const u = userEvent.setup();
  render(<ActionRail item={item} />);
  await u.click(screen.getByRole("button", { name: "Gabung" }));
  expect(screen.getByRole("dialog", { name: "Gabung Regarfriends" })).toBeInTheDocument();
  await u.keyboard("{Escape}");
  await u.click(screen.getByRole("button", { name: "Bagikan" }));
  expect(screen.queryByRole("dialog", { name: /^Masuk untuk/ })).toBeNull();
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});

test("signing in closes the sheet, and the actions then work directly", async () => {
  const u = userEvent.setup();
  render(<ActionRail item={item} />);
  await u.click(screen.getByRole("button", { name: "Suka" }));
  expect(screen.getByRole("dialog", { name: "Masuk untuk menyukai konten" })).toBeInTheDocument();

  act(() => setSignedIn(true));
  expect(screen.queryByRole("dialog")).toBeNull();

  await u.click(screen.getByRole("button", { name: "Suka" }));
  expect(screen.getByRole("button", { name: "Batal suka" })).toBeInTheDocument();
  await u.click(screen.getByRole("button", { name: "Ikuti dimas.mancing" }));
  expect(screen.getByRole("button", { name: "Berhenti mengikuti dimas.mancing" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).toBeNull();
});
