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

test("Following and Friends hold only posts from followed and mutual accounts", () => {
  expect(following.map((p) => p.creator.username).sort()).toEqual(["dimas.mancing", "regarsport_official"]);
  expect(friends.map((p) => p.creator.username)).toEqual(["dimas.mancing"]);
});

test("switching tabs shows that tab's own feed and hides the others", async () => {
  const u = userEvent.setup();
  render(<Feed items={feed} following={following} friends={friends} me={me} catalog={catalog} />);

  expect(articles("Untukmu")).toHaveLength(feed.length);
  expect(articles("Following")).toHaveLength(0);
  expect(panel("Following")).toHaveAttribute("inert");

  await u.click(screen.getByRole("button", { name: "Following" }));
  expect(screen.getByRole("button", { name: "Following" })).toHaveAttribute("aria-pressed", "true");
  expect(articles("Following")).toHaveLength(following.length);
  expect(panel("Following")).not.toHaveAttribute("inert");
  expect(panel("Untukmu")).toHaveAttribute("inert");

  await u.click(screen.getByRole("button", { name: "Friends" }));
  expect(articles("Friends")).toHaveLength(friends.length);
  expect(within(panel("Friends")).getAllByText(/dimas\.mancing/).length).toBeGreaterThan(0);
});

test("a tab with no posts explains why and points to Jelajahi", async () => {
  const u = userEvent.setup();
  render(<Feed items={feed} following={[]} friends={[]} me={me} catalog={catalog} />);
  await u.click(screen.getByRole("button", { name: "Friends" }));
  expect(within(panel("Friends")).getByText("Belum ada konten dari teman")).toBeInTheDocument();
  expect(within(panel("Friends")).getByRole("link", { name: "Jelajahi kreator" })).toHaveAttribute("href", "/jelajahi");
});
