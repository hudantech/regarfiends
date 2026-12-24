import { beforeEach, expect, test, vi } from "vitest";
import { getCatalog, getCurrentUser } from "@/lib/data";
import { toFeedItem } from "@/lib/my-posts/feed-item";
import { getMedia } from "@/lib/my-posts/media";
import { deleteMyPost, getMyPosts, saveMyPost, subscribeMyPosts, type StoredPost } from "@/lib/my-posts/store";

const base: StoredPost = {
  id: "rf-1",
  status: "published",
  createdAt: 1,
  route: "content",
  segmentId: "olahraga--lari",
  categoryId: "jaket-olahraga",
  kind: "custom",
  sku: null,
  productCode: "DSSBLM184866",
  withBasket: true,
  po: null,
  barcode: null,
  title: "Lari pagi bareng tim",
  caption: "Hoodie baru kami #larikomunitas",
  media: { kind: "video", count: 1 },
};

beforeEach(async () => {
  localStorage.clear();
  for (const p of getMyPosts()) await deleteMyPost(p.id);
});

test("saving stores the post and its media, newest first", async () => {
  const listener = vi.fn();
  const off = subscribeMyPosts(listener);
  await saveMyPost(base, [new Blob(["v"], { type: "video/mp4" })]);
  await saveMyPost({ ...base, id: "rf-2", createdAt: 2, status: "draft" });
  off();
  expect(getMyPosts().map((p) => p.id)).toEqual(["rf-2", "rf-1"]);
  expect(listener).toHaveBeenCalledTimes(2);
  expect(await getMedia("rf-1")).toHaveLength(1);
  expect(JSON.parse(localStorage.getItem("regarfriends:posts")!)).toHaveLength(2);
});

test("saving again with the same id updates the draft and keeps its media", async () => {
  await saveMyPost({ ...base, status: "draft" }, [new Blob(["v"])]);
  await saveMyPost({ ...base, title: "Judul baru" });
  expect(getMyPosts()).toHaveLength(1);
  expect(getMyPosts()[0]).toMatchObject({ status: "published", title: "Judul baru" });
  expect(await getMedia("rf-1")).toHaveLength(1);
});

test("deleting removes the post and its media", async () => {
  await saveMyPost(base, [new Blob(["v"])]);
  await deleteMyPost("rf-1");
  expect(getMyPosts()).toEqual([]);
  expect(await getMedia("rf-1")).toEqual([]);
});

test("a full browser storage rejects the save", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  await expect(saveMyPost(base)).rejects.toThrow();
  expect(getMyPosts()).toEqual([]);
});

test("a stored post becomes a feed item with one product and a segment hashtag", async () => {
  const catalog = await getCatalog();
  const { creator } = await getCurrentUser();
  const item = toFeedItem(base, creator, catalog, ["blob:1"]);
  expect(item).toMatchObject({
    id: "rf-1",
    title: "Lari pagi bareng tim",
    media: { kind: "video", src: "blob:1" },
    likes: 0,
    route: "content",
  });
  expect(item.products.map((p) => p.code)).toEqual(["DSSBLM184866"]);
  expect(item.caption).toBe("Hoodie baru kami #larikomunitas #Lari");
  const price = (commission?: number) => toFeedItem({ ...base, commission }, creator, catalog, ["blob:1"]).products[0].price;
  expect(price(4000)).toBe(price() + 4000);
  expect(toFeedItem({ ...base, withBasket: false }, creator, catalog, ["blob:1"]).products).toEqual([]);
  expect(toFeedItem({ ...base, caption: "pagi #lari" }, creator, catalog, ["blob:1"]).caption).toBe("pagi #lari");
});
