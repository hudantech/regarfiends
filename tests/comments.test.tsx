import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, expect, test } from "vitest";
import ActionRail from "@/components/feed/ActionRail";
import CommentBar from "@/components/feed/CommentBar";
import { relativeTime } from "@/lib/comments";
import { getFeed } from "@/lib/data";
import { setSignedIn } from "@/lib/session-client";
import type { FeedItem } from "@/lib/types";

let feed: FeedItem[];
beforeAll(async () => {
  feed = await getFeed();
});
beforeEach(() => {
  localStorage.clear();
  setSignedIn(true);
});

const me = { username: "sari.lari", displayName: "Sari" };
const openComments = async (item = feed[0]) => {
  const u = userEvent.setup();
  render(<ActionRail item={item} me={me} />);
  await u.click(screen.getByRole("button", { name: "Komentar" }));
  return { u, sheet: screen.getByRole("dialog", { name: /komentar$/ }) };
};

test("anyone can read comments; replies stay folded until asked", async () => {
  setSignedIn(false);
  const { u, sheet } = await openComments();
  expect(sheet).toHaveAccessibleName("318 komentar");
  expect(within(sheet).getByText(/Proses QC-nya rapi banget/)).toBeInTheDocument();
  expect(within(sheet).queryByText(/jahitannya juga kuat/)).toBeNull();
  await u.click(within(sheet).getByRole("button", { name: "Lihat 1 balasan" }));
  expect(within(sheet).getByText(/jahitannya juga kuat/)).toBeInTheDocument();
  // Penulis konten ditandai Kreator.
  expect(within(sheet).getAllByText("Kreator").length).toBeGreaterThan(0);
});

test("signed out: writing asks to sign in, and there is no reply button", async () => {
  setSignedIn(false);
  const { u, sheet } = await openComments();
  expect(within(sheet).queryByRole("button", { name: /^Balas/ })).toBeNull();
  await u.click(within(sheet).getByRole("button", { name: "Masuk untuk berkomentar" }));
  expect(screen.getByRole("dialog", { name: "Masuk untuk berkomentar" })).toBeInTheDocument();
});

test("posting a comment shows it on top, counts it, and it can be deleted", async () => {
  const { u, sheet } = await openComments();
  const send = within(sheet).getByRole("button", { name: "Kirim komentar" });
  expect(send).toBeDisabled();
  await u.type(within(sheet).getByRole("textbox", { name: "Tulis komentar" }), "Mantap bang!{Enter}");
  expect(within(sheet).getByRole("textbox", { name: "Tulis komentar" })).toHaveValue("");
  const first = within(sheet).getAllByTestId("comment")[0];
  expect(first).toHaveTextContent("sari.lari");
  expect(first).toHaveTextContent("Mantap bang!");
  expect(first).toHaveTextContent("Baru saja");
  expect(sheet).toHaveAccessibleName("319 komentar");
  expect(screen.getByRole("button", { name: "Komentar" }).parentElement).toHaveTextContent("319");

  await u.click(within(first).getByRole("button", { name: "Hapus" }));
  await u.click(within(first).getByRole("button", { name: "Hapus komentar" }));
  expect(within(sheet).queryByText("Mantap bang!")).toBeNull();
  expect(sheet).toHaveAccessibleName("318 komentar");
});

test("replying goes into the parent thread and stays visible", async () => {
  const { u, sheet } = await openComments();
  await u.click(within(sheet).getByRole("button", { name: "Balas @bayu.mancing" }));
  expect(within(sheet).getByText("Membalas")).toBeInTheDocument();
  await u.type(within(sheet).getByRole("textbox", { name: "Tulis komentar" }), "Ikut pesan juga{Enter}");
  const thread = within(sheet).getByRole("list", { name: "Balasan untuk @bayu.mancing" });
  expect(within(thread).getByText("Ikut pesan juga")).toBeInTheDocument();
  expect(within(sheet).queryByText("Membalas")).toBeNull();
  // Balasan contoh lain tetap terlipat.
  expect(within(sheet).getByRole("button", { name: "Lihat 2 balasan" })).toBeInTheDocument();
});

test("liking a comment toggles its heart and count", async () => {
  const { u, sheet } = await openComments();
  const first = within(sheet).getAllByTestId("comment")[0];
  await u.click(within(first).getByRole("button", { name: "Suka komentar" }));
  expect(within(first).getByRole("button", { name: "Batal suka komentar" })).toHaveTextContent("49");
});

test("comments are kept on this device", async () => {
  const { u, sheet } = await openComments(feed[1]);
  await u.type(within(sheet).getByRole("textbox", { name: "Tulis komentar" }), "Tersimpan{Enter}");
  expect(JSON.parse(localStorage.getItem("rf_komentar")!)).toEqual([expect.objectContaining({ postId: feed[1].id, text: "Tersimpan" })]);
});

test("relativeTime matches the sample format", () => {
  const now = 1_000_000_000;
  expect(relativeTime(now - 10_000, now)).toBe("Baru saja");
  expect(relativeTime(now - 5 * 60_000, now)).toBe("5 mnt");
  expect(relativeTime(now - 2 * 3_600_000, now)).toBe("2 jam");
  expect(relativeTime(now - 3 * 86_400_000, now)).toBe("3 hari");
});

test("comment bar opens the sheet with the input ready", async () => {
  const u = userEvent.setup();
  render(<CommentBar item={feed[0]} me={me} />);
  await u.click(screen.getByRole("button", { name: "Tambahkan komentar untuk konten @dimas.mancing" }));
  const sheet = screen.getByRole("dialog", { name: "318 komentar" });
  await waitFor(() => expect(within(sheet).getByRole("textbox", { name: "Tulis komentar" })).toHaveFocus());
});

test("signed out: comment bar asks to sign in", async () => {
  setSignedIn(false);
  const u = userEvent.setup();
  render(<CommentBar item={feed[0]} me={me} />);
  expect(screen.getByText("Masuk untuk berkomentar")).toBeInTheDocument();
  await u.click(screen.getByRole("button", { name: /Tambahkan komentar/ }));
  expect(screen.getByRole("dialog", { name: "Masuk untuk berkomentar" })).toBeInTheDocument();
});
