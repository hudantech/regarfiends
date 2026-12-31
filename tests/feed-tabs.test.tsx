import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import Feed from "@/components/feed/Feed";
import { getCatalog, getCurrentUser, getFeed, getFollowingFeed, getFriendsFeed } from "@/lib/data";
import type { Catalog } from "@/lib/unggah/rules";
import type { Creator, FeedItem } from "@/lib/types";

let catalog: Catalog;
let me: Creator;
let feed: FeedItem[];
let following: FeedItem[];
let friends: FeedItem[];
beforeAll(async () => {
  [catalog, { creator: me }, feed, following, friends] = await Promise.all([getCatalog(), getCurrentUser(), getFeed(), getFollowingFeed(), getFriendsFeed()]);
});
beforeEach(() => {
  localStorage.clear();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  globalThis.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
});

const panel = (tab: string) => document.querySelector(`[data-feed-tab="${tab}"]`) as HTMLElement;
const articles = (tab: string) => within(panel(tab)).queryAllByRole("article", { hidden: true });

test("Mengikuti and Teman hold only posts from followed and mutual accounts", () => {
  expect(following.map((p) => p.creator.username).sort()).toEqual(["dimas.mancing", "regarsport_official"]);
  expect(friends.map((p) => p.creator.username)).toEqual(["dimas.mancing"]);
});

test("switching tabs shows that tab's own feed and hides the others", async () => {
  const u = userEvent.setup();
  render(<Feed items={feed} following={following} friends={friends} me={me} catalog={catalog} />);

  expect(articles("Untukmu")).toHaveLength(feed.length);
  expect(articles("Mengikuti")).toHaveLength(0);
  expect(panel("Mengikuti")).toHaveAttribute("inert");

  await u.click(screen.getByRole("button", { name: "Mengikuti" }));
  expect(screen.getByRole("button", { name: "Mengikuti" })).toHaveAttribute("aria-pressed", "true");
  expect(articles("Mengikuti")).toHaveLength(following.length);
  expect(panel("Mengikuti")).not.toHaveAttribute("inert");
  expect(panel("Untukmu")).toHaveAttribute("inert");

  await u.click(screen.getByRole("button", { name: "Teman" }));
  expect(articles("Teman")).toHaveLength(friends.length);
  expect(within(panel("Teman")).getAllByText(/dimas\.mancing/).length).toBeGreaterThan(0);
});

test("a tab with no posts explains why and points to Jelajahi", async () => {
  const u = userEvent.setup();
  render(<Feed items={feed} following={[]} friends={[]} me={me} catalog={catalog} />);
  await u.click(screen.getByRole("button", { name: "Teman" }));
  expect(within(panel("Teman")).getByText("Belum ada konten dari teman")).toBeInTheDocument();
  expect(within(panel("Teman")).getByRole("link", { name: "Jelajahi kreator" })).toHaveAttribute("href", "/jelajahi");
});

test("a floating button offers the creator opportunity and links to Perjalanan kreator", () => {
  render(<Feed items={feed} following={following} friends={friends} me={me} catalog={catalog} />);
  expect(screen.getByRole("link", { name: "Unggah konten, dapatkan royalti" })).toHaveAttribute("href", "/perjalanan-kreator");
});

test("Beranda has no comment bar; a viewer with commentBar shows one for the first post", () => {
  const { unmount } = render(<Feed items={feed} following={following} friends={friends} me={me} catalog={catalog} />);
  expect(screen.queryByRole("button", { name: /^Tambahkan komentar/ })).toBeNull();
  unmount();
  render(<Feed items={feed} me={me} catalog={catalog} topBar={<header />} commentBar />);
  expect(screen.getByRole("button", { name: `Tambahkan komentar untuk konten @${feed[0].creator.username}` })).toBeInTheDocument();
});
