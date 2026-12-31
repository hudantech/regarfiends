import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import JelajahiView from "@/components/jelajahi/JelajahiView";
import PostGrid from "@/components/jelajahi/PostGrid";
import SearchBox from "@/components/jelajahi/SearchBox";
import SearchFeedTopBar from "@/components/nav/SearchFeedTopBar";
import { getCatalog, getExploreFeed, searchCreators } from "@/lib/data";
import { searchPosts } from "@/lib/search-posts";
import type { FeedItem, Segment } from "@/lib/types";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, back: vi.fn() }) }));

let feed: FeedItem[];
let segments: Segment[];
beforeAll(async () => {
  feed = await getExploreFeed();
  segments = (await getCatalog()).segments;
});

beforeEach(() => push.mockClear());

const view = () => render(<JelajahiView posts={feed} segments={segments} />);

test("shows the five category tabs, Olahraga first selected, without creator or content sections", () => {
  view();
  const tabs = within(screen.getByRole("tablist", { name: "Kategori" })).getAllByRole("tab");
  expect(tabs.map((t) => t.textContent)).toEqual(["Pekerjaan", "Olahraga", "Hobi & Komunitas", "Instansi/Lembaga", "Event"]);
  expect(screen.getByRole("tab", { name: "Olahraga" })).toHaveAttribute("aria-selected", "true");
  expect(screen.queryByRole("heading", { name: "Kreator populer" })).toBeNull();
  // Olahraga: semua konten olahraga, tanpa produk Regar.
  expect(screen.getAllByTestId("post-tile")).toHaveLength(11);
  expect(screen.queryAllByTestId("product-tile")).toHaveLength(0);
  expect(screen.queryByText("Produk Regar")).toBeNull();
});

test("sub-categories narrow the tab, and switching tabs resets them", async () => {
  view();
  await userEvent.click(screen.getByRole("button", { name: "Basket" }));
  expect(screen.getAllByTestId("post-tile")).toHaveLength(2);

  await userEvent.click(screen.getByRole("tab", { name: "Hobi & Komunitas" }));
  expect(screen.getByRole("button", { name: "Semua" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Memancing" })).toBeInTheDocument();
  expect(screen.getAllByTestId("post-tile")).toHaveLength(3);

  await userEvent.click(screen.getByRole("tab", { name: "Pekerjaan" }));
  expect(screen.getByText("Belum ada konten di sini")).toBeInTheDocument();
});

test("typing does nothing until Cari is pressed, then opens the results page", async () => {
  view();
  const box = screen.getByRole("searchbox");
  expect(screen.queryByRole("button", { name: "Cari" })).toBeNull();
  await userEvent.type(box, "zzz");
  // Tab dan konten tidak berubah saat mengetik.
  expect(screen.getByRole("tablist")).toBeInTheDocument();
  expect(screen.getAllByTestId("post-tile")).toHaveLength(11);
  expect(push).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole("button", { name: "Cari" }));
  expect(push).toHaveBeenCalledWith("/jelajahi/cari?q=zzz");
});

test("Enter searches too, and a blank query goes nowhere", async () => {
  view();
  const box = screen.getByRole("searchbox");
  await userEvent.type(box, "   {Enter}");
  expect(push).not.toHaveBeenCalled();
  await userEvent.clear(box);
  await userEvent.type(box, " #nataru {Enter}");
  expect(push).toHaveBeenCalledWith("/jelajahi/cari?q=%23nataru");
});

test("searchPosts matches captions, usernames and tagged product codes, ignoring case", () => {
  expect(searchPosts(feed, "NATARU")).toHaveLength(1);
  expect(searchPosts(feed, "raka.basket")).toHaveLength(2);
  expect(searchPosts(feed, "dssblm166325")).toHaveLength(1);
  expect(searchPosts(feed, "zzz")).toHaveLength(0);
  expect(searchPosts(feed, "  ")).toHaveLength(0);
});

test("has no popular-hashtag section", () => {
  view();
  expect(screen.queryByText("Tagar populer")).toBeNull();
});

test("on the results page the search keeps the Akun tab", async () => {
  render(<SearchBox defaultValue="rina" tab="akun" />);
  await userEvent.click(screen.getByRole("button", { name: "Cari" }));
  expect(push).toHaveBeenCalledWith("/jelajahi/cari?q=rina&tab=akun");
});

test("searchCreators matches username or display name, never the signed-in account", async () => {
  expect((await searchCreators("BASKET")).map((e) => e.creator.username)).toEqual(["raka.basket"]);
  expect((await searchCreators("rina")).map((e) => e.creator.username)).toEqual(["rina.run"]);
  expect(await searchCreators("sari")).toEqual([]);
  expect(await searchCreators(" ")).toEqual([]);
  // Akun tanpa hubungan apa pun muncul dengan status Ikuti.
  expect(await searchCreators("andi")).toEqual([expect.objectContaining({ iFollow: false, followsMe: false })]);
});

test("result tiles and category tiles open their own viewer", async () => {
  const { unmount } = render(<PostGrid posts={searchPosts(feed, "basket")} hrefOf={(id) => `/jelajahi/cari/lihat?q=basket&id=${id}`} />);
  expect(screen.getAllByTestId("post-tile")[0]).toHaveAttribute("href", "/jelajahi/cari/lihat?q=basket&id=jel-3");
  unmount();
  view();
  expect(screen.getAllByTestId("post-tile")[0]).toHaveAttribute("href", "/jelajahi/lihat?kategori=olahraga&id=post-3");
  await userEvent.click(screen.getByRole("button", { name: "Basket" }));
  expect(screen.getAllByTestId("post-tile")[0]).toHaveAttribute("href", "/jelajahi/lihat?kategori=olahraga&segmen=olahraga--basket&id=jel-3");
});

test("the search viewer header has a back button and a search field leading back to the results", () => {
  render(<SearchFeedTopBar query="basket" back="/jelajahi/cari?q=basket" />);
  expect(screen.getByRole("button", { name: "Kembali" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Cari: basket" })).toHaveAttribute("href", "/jelajahi/cari?q=basket");
  expect(screen.queryByRole("button", { name: "Untukmu" })).toBeNull();
});

test("the category viewer header has an empty search field leading to Jelajahi", () => {
  render(<SearchFeedTopBar back="/jelajahi" />);
  expect(screen.getByRole("button", { name: "Kembali" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Cari konten" })).toHaveAttribute("href", "/jelajahi");
  expect(screen.getByText("Cari konten atau #tagar")).toBeInTheDocument();
});
