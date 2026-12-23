import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import Feed from "@/components/feed/Feed";
import { FRONT_PAGE_MAX } from "@/lib/front-page";
import { getCatalog, getCurrentUser, getFeed, getFrontPage } from "@/lib/data";
import { deleteMyPost, getMyPosts, saveMyPost, type StoredPost } from "@/lib/my-posts/store";

vi.mock("@/lib/session-actions", () => ({ masuk: vi.fn() }));

beforeEach(async () => {
  localStorage.clear();
  for (const p of getMyPosts()) await deleteMyPost(p.id);
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  globalThis.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
});

async function frontPage(id: string, signedIn = Promise.resolve(false)) {
  const [items, { creator: me }, catalog] = await Promise.all([getFrontPage(id), getCurrentUser(), getCatalog()]);
  const view = render(<Feed items={items} creator={items[0].creator} me={me} catalog={catalog} signedIn={signedIn} />);
  await act(() => signedIn);
  return view;
}

test("a creator with two posts shows both, the opened one first", async () => {
  expect((await getFrontPage("post-1")).map((p) => p.id)).toEqual(["post-1", "dimas-1"]);
  expect((await getFrontPage("dimas-1")).map((p) => p.id)).toEqual(["dimas-1", "post-1"]);
});

test("a creator with thirty posts shows at most fifteen, all theirs and all with a keranjang", async () => {
  // Konten yang dibuka tetap pertama walaupun urutannya di luar 15 besar.
  for (const id of ["post-2", "regarsport-29"]) {
    const items = await getFrontPage(id);
    expect(items).toHaveLength(FRONT_PAGE_MAX);
    expect(items[0].id).toBe(id);
    expect(new Set(items.map((p) => p.id)).size).toBe(FRONT_PAGE_MAX);
    expect(items.every((p) => p.creator.username === "regarsport_official" && p.products.length > 0)).toBe(true);
  }
  expect(await getFrontPage("tidak-ada")).toEqual([]);
});

test("the front page swaps the feed tabs for the creator and links to the landing page", async () => {
  await frontPage("post-1");
  expect(screen.getByText("2 konten")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Untukmu" })).toBeNull();
  expect(screen.getByRole("link", { name: /Peluang Kreator/ })).toHaveAttribute("href", "/perjalanan-kreator");
  expect(screen.queryByRole("link", { name: /Tanya TITEN/ })).toBeNull();
});

test("every post sits next to the creator's referral link, reachable by swipe or Gabung", async () => {
  await frontPage("post-1");
  const [first] = screen.getAllByTestId("geser-referral");
  const referral = within(within(first).getByRole("region", { name: "Link referral @dimas.mancing" }));
  expect(referral.getByRole("link", { name: "Daftar jadi kreator" })).toHaveAttribute("href", "/gabung?ref=dimas.mancing");
  const scrollTo = vi.fn();
  first.scrollTo = scrollTo as never;
  Object.defineProperty(first, "clientWidth", { value: 400 });
  await userEvent.click(within(first).getByRole("button", { name: "Gabung jadi kreator" }));
  expect(scrollTo).toHaveBeenCalledWith({ left: 400, behavior: "smooth" });
});

test("the video pauses while the referral link is on screen", async () => {
  await frontPage("post-1");
  const [first] = screen.getAllByTestId("geser-referral");
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  pause.mockClear();
  Object.defineProperty(first, "clientWidth", { value: 400 });
  first.scrollLeft = 400;
  fireEvent.scroll(first);
  expect(pause).toHaveBeenCalled();
  // Badge tidak menutupi panel referral.
  expect(screen.getByTestId("floating-badge").parentElement).toHaveClass("hidden");
});

test("your own front page adds the keranjang posts you just uploaded, after the opened one", async () => {
  URL.createObjectURL = vi.fn(() => "blob:x");
  const base: StoredPost = {
    id: "rf-1", status: "published", createdAt: 1, route: "content", segmentId: "olahraga--lari", categoryId: "jaket-olahraga",
    kind: "custom", sku: null, productCode: "DSSBLM184866", withBasket: true, po: null, barcode: null, title: "Baru", caption: "",
    media: { kind: "video", count: 1 },
  };
  await saveMyPost(base, [new Blob(["v"])]);
  await saveMyPost({ ...base, id: "rf-2", withBasket: false, productCode: null, title: "Tanpa keranjang" }, [new Blob(["v"])]);
  const { container, unmount } = await frontPage("post-3", Promise.resolve(true));
  expect(await screen.findByText("Baru")).toBeInTheDocument();
  expect([...container.querySelectorAll("[data-index]")].map((e) => e.id)).toEqual(["post-3", "rf-1"]);
  expect(screen.getByText("2 konten")).toBeInTheDocument();
  unmount();
  // Tidak ikut di front page kreator lain.
  await frontPage("post-1");
  expect(screen.queryByText("Baru")).toBeNull();
});

test("your own front page offers the link to share instead of signing up", async () => {
  await frontPage("post-3", Promise.resolve(true));
  const referral = within(screen.getByRole("region", { name: "Link referral @sari.lari" }));
  expect(referral.queryByRole("link", { name: "Daftar jadi kreator" })).toBeNull();
  expect(referral.getByRole("button", { name: "Salin link referral" })).toBeInTheDocument();
});

test("Beranda floats Tanya TITEN for everyone, not the landing page", async () => {
  const [items, { creator: me }, catalog] = await Promise.all([getFeed(), getCurrentUser(), getCatalog()]);
  const signedIn = Promise.resolve(true);
  render(<Feed items={items} me={me} catalog={catalog} signedIn={signedIn} />);
  await act(() => signedIn);
  expect(screen.getByRole("link", { name: /Tanya TITEN/ })).toHaveAttribute("href", "http://localhost:3001/chat");
  expect(screen.queryByRole("link", { name: /Peluang Kreator/ })).toBeNull();
  expect(screen.queryByTestId("geser-referral")).toBeNull();
});
