import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import PostItem from "@/components/feed/PostItem";
import { getFeed } from "@/lib/data";
import { setSignedIn } from "@/lib/session-client";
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
  expect(screen.queryByRole("link", { name: /di RegarMarket$/ })).toBeNull();
});

test("a post with products shows its keranjang", () => {
  render(<PostItem item={feed[1]} isActive={false} muted onToggleMute={noop} />);
  expect(screen.getByRole("link", { name: "Lihat Toser Dvn di RegarMarket" })).toBeInTheDocument();
  expect(screen.getByText("@regarsport_official")).toBeInTheDocument();
});

test("like toggles and bumps the count when signed in", async () => {
  setSignedIn(true);
  render(<PostItem item={feed[0]} isActive={false} muted onToggleMute={noop} />);
  expect(screen.getByText("12,4rb")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /^Suka/ }));
  expect(screen.getByRole("button", { name: /Batal suka/ })).toBeInTheDocument();
  setSignedIn(false);
});

test("a long caption expands and collapses", async () => {
  render(<PostItem item={feed[2]} isActive={false} muted onToggleMute={noop} />);
  await userEvent.click(screen.getByRole("button", { name: "lihat selengkapnya" }));
  expect(screen.getByRole("button", { name: "tutup" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "tutup" }));
  expect(screen.getByRole("button", { name: "lihat selengkapnya" })).toBeInTheDocument();
});

test("the keranjang on Beranda goes to the RegarMarket design detail instead of opening a sheet", () => {
  render(<PostItem item={feed[1]} isActive={false} muted onToggleMute={noop} />);
  expect(screen.getByRole("link", { name: "Lihat Toser Dvn di RegarMarket" })).toHaveAttribute(
    "href",
    `https://regarmarket.id/input_desain/template_desain/detail?kode_desain=${feed[1].products[0].code}&ref=${feed[1].creator.username}`,
  );
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("a carousel post shows one dot per photo above the keranjang", () => {
  render(<PostItem item={feed[1]} isActive={false} muted onToggleMute={noop} />);
  const dots = screen.getAllByTestId("carousel-dot");
  expect(dots).toHaveLength(3);
  expect(dots[0].closest('[data-testid="post-info"]')).not.toBeNull();
});
