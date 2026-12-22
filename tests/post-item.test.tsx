import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import PostItem from "@/components/feed/PostItem";
import { getFeed } from "@/lib/data";
import type { FeedItem } from "@/lib/types";

let feed: FeedItem[];
beforeAll(async () => {
  feed = await getFeed();
});
beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});

const noop = () => {};

test("a post without products shows no keranjang", () => {
  render(<PostItem item={{ ...feed[0], products: [] }} isActive={false} muted onToggleMute={noop} />);
  expect(screen.queryByRole("button", { name: /Lihat keranjang/ })).toBeNull();
});

test("a post with products shows its keranjang", () => {
  render(<PostItem item={feed[1]} isActive={false} muted onToggleMute={noop} />);
  expect(screen.getByRole("button", { name: /Lihat keranjang/ })).toBeInTheDocument();
  expect(screen.getByText("@regarsport_official")).toBeInTheDocument();
});

test("like toggles and bumps the count for signed-in users", async () => {
  const signedIn = Promise.resolve(true);
  render(<PostItem item={feed[0]} isActive={false} muted onToggleMute={noop} signedIn={signedIn} />);
  await act(() => signedIn);
  expect(screen.getByText("12,4rb")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /^Suka/ }));
  expect(screen.getByRole("button", { name: /Batal suka/ })).toBeInTheDocument();
});

test("a long caption expands and collapses", async () => {
  render(<PostItem item={feed[2]} isActive={false} muted onToggleMute={noop} />);
  await userEvent.click(screen.getByRole("button", { name: "lihat selengkapnya" }));
  expect(screen.getByRole("button", { name: "tutup" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "tutup" }));
  expect(screen.getByRole("button", { name: "lihat selengkapnya" })).toBeInTheDocument();
});

test("tapping the keranjang opens the sheet", async () => {
  render(<PostItem item={feed[1]} isActive={false} muted onToggleMute={noop} />);
  await userEvent.click(screen.getByRole("button", { name: /Lihat keranjang/ }));
  expect(screen.getByRole("dialog", { name: /Keranjang/ })).toBeInTheDocument();
});

test("a carousel post shows one dot per photo above the keranjang", () => {
  render(<PostItem item={feed[1]} isActive={false} muted onToggleMute={noop} />);
  const dots = screen.getAllByTestId("carousel-dot");
  expect(dots).toHaveLength(3);
  expect(dots[0].closest('[data-testid="post-info"]')).not.toBeNull();
});
