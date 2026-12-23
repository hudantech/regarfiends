import { describe, expect, test } from "vitest";
import { getCreators, getCurrentUser, getFeed, getNotifications, getProducts } from "@/lib/data";

describe("getFeed", () => {
  test("returns the three dummy posts in order", async () => {
    const feed = await getFeed();
    expect(feed.map((p) => p.id)).toEqual(["post-1", "post-2", "post-3"]);
  });

  test("resolves media, creators and products", async () => {
    const feed = await getFeed();
    expect(feed[0].media).toEqual({ kind: "video", src: "/media/video-1.mp4" });
    expect(feed[1].media).toEqual({
      kind: "carousel",
      images: ["/media/nataru-1.jpeg", "/media/nataru-2.jpeg", "/media/nataru-3.jpeg"],
    });
    expect(feed[1].products.map((p) => p.code)).toEqual(["DSBRDR324924", "DSSBLM324915", "DSSBLM324921"]);
    expect(feed[1].creator.username).toBe("regarsport_official");
  });

  test("silently drops product codes missing from the catalog", async () => {
    const feed = await getFeed();
    expect(feed[2].products.map((p) => p.code)).toEqual(["DSSBLM184866"]);
  });
});

test("getProducts returns the five catalog products", async () => {
  expect((await getProducts()).map((p) => p.code)).toHaveLength(5);
});

test("getCurrentUser is sari.lari with her post and earnings", async () => {
  const me = await getCurrentUser();
  expect(me.creator.username).toBe("sari.lari");
  expect(me.posts.map((p) => p.id)).toEqual(["post-3"]);
  expect(me.earnings).toEqual({ monthTotal: 127000, pending: 35000, available: 92000, clicks: 1340, orders: 17 });
});

test("getNotifications returns six items covering every type", async () => {
  const n = await getNotifications();
  expect(n).toHaveLength(6);
  expect(new Set(n.map((x) => x.type))).toEqual(new Set(["like", "comment", "follow", "sale"]));
});

test("getCurrentUser also returns the posts they saved", async () => {
  const me = await getCurrentUser();
  expect(me.saved.map((p) => p.id)).toEqual(["post-1", "post-2"]);
});

test("getCreators lists other creators, most followed first", async () => {
  const creators = await getCreators();
  expect(creators.map((c) => c.username)).toEqual(["regarsport_official", "dimas.mancing"]);
});
