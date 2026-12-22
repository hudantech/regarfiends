import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import Feed from "@/components/feed/Feed";
import ProfilTabs from "@/components/profil/ProfilTabs";
import { getCatalog, getCurrentUser, getFeed } from "@/lib/data";
import { deleteMyPost, getMyPosts, saveMyPost, type StoredPost } from "@/lib/my-posts/store";
import type { Catalog } from "@/lib/unggah/rules";
import type { Creator, FeedItem } from "@/lib/types";

let catalog: Catalog;
let feed: FeedItem[];
let me: Awaited<ReturnType<typeof getCurrentUser>>;
let creator: Creator;
beforeAll(async () => {
  catalog = await getCatalog();
  feed = await getFeed();
  me = await getCurrentUser();
  creator = me.creator;
});
beforeEach(async () => {
  localStorage.clear();
  for (const p of getMyPosts()) await deleteMyPost(p.id);
  let n = 0;
  URL.createObjectURL = vi.fn(() => `blob:${++n}`);
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  globalThis.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
});

const post = (over: Partial<StoredPost>): StoredPost => ({
  id: "rf-1",
  status: "published",
  createdAt: 1,
  route: "testimonial",
  segmentId: "olahraga--lari",
  categoryId: "jaket-olahraga",
  kind: "custom",
  sku: null,
  productCode: "DSSBLM184866",
  withBasket: true,
  po: "PO-261001",
  barcode: null,
  title: "Hoodie tim lari",
  caption: "Nyaman dipakai 10K",
  media: { kind: "video", count: 1 },
  ...over,
});

test("my published content leads the Beranda feed with its title; drafts stay out", async () => {
  await saveMyPost(post({}), [new Blob(["v"], { type: "video/mp4" })]);
  await saveMyPost(post({ id: "rf-d", status: "draft", title: "Masih draft", createdAt: 2 }));
  render(<Feed items={feed} me={creator} catalog={catalog} />);
  await screen.findByText("Hoodie tim lari");
  const sections = screen.getAllByRole("article");
  expect(sections).toHaveLength(feed.length + 1);
  const mine = sections[0];
  expect(within(mine).getByText("Hoodie tim lari")).toBeInTheDocument();
  expect(within(mine).getByText("Testimoni")).toBeInTheDocument();
  expect(within(mine).getByText("Hoodie Running Edition 3")).toBeInTheDocument();
  expect(screen.queryByText("Masih draft")).toBeNull();
  expect(mine.closest("section")).toHaveAttribute("id", "rf-1");
});

test("Profil shows my new content and lets me resume or delete drafts", async () => {
  await saveMyPost(post({}), [new Blob(["v"], { type: "video/mp4" })]);
  await saveMyPost(post({ id: "rf-d", status: "draft", title: "Masih draft", createdAt: 2, media: null }));
  const u = userEvent.setup();
  render(<ProfilTabs posts={me.posts} saved={me.saved} />);
  expect(await screen.findAllByTestId("profile-tile")).toHaveLength(me.posts.length + 1);
  await u.click(screen.getByRole("tab", { name: /Draft/ }));
  expect(screen.getByText("Masih draft")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Lanjutkan/ })).toHaveAttribute("href", "/unggah?draft=rf-d");
  await u.click(screen.getByRole("button", { name: "Hapus draft Masih draft" }));
  await act(async () => {});
  expect(screen.queryByText("Masih draft")).toBeNull();
  expect(screen.getByText("Belum ada draft.")).toBeInTheDocument();
});
