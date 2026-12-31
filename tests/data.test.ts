import { describe, expect, test } from "vitest";
import { getCreators, getCurrentUser, getFeed, getNotifications, getProducts, getUnreadNotificationCount } from "@/lib/data";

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
    expect(feed.map((p) => p.products.map((x) => x.name))).toEqual([["Verywell Dvn"], ["Toser Dvn"], ["Runwear Lekbong"]]);
    expect(feed[1].products[0]).toMatchObject({ code: "DSSBLM280378", price: 138663, image: "/media/toser-dvn.png" });
    expect(feed[1].creator.username).toBe("regarsport_official");
  });

  test("silently drops product codes missing from the catalog", async () => {
    const feed = await getFeed();
    expect(feed[2].products.map((p) => p.code)).toEqual(["DSSBLMOB276213"]);
  });
});

test("getProducts returns the eight featured products, the three keranjang designs first", async () => {
  const products = await getProducts();
  expect(products).toHaveLength(8);
  expect(products.slice(0, 3).map((p) => p.name)).toEqual(["Verywell Dvn", "Toser Dvn", "Runwear Lekbong"]);
});

test("getCurrentUser is sari.lari with her post and earnings", async () => {
  const me = await getCurrentUser();
  expect(me.creator.username).toBe("sari.lari");
  expect(me.posts.map((p) => p.id)).toEqual(["post-3"]);
  expect(me.earnings).toEqual({ monthTotal: 245000, pending: 82000, withdrawable: 118000, inTransfer: 45000 });
});

test("getNotifications returns six items covering every type", async () => {
  const n = await getNotifications();
  expect(n).toHaveLength(6);
  expect(new Set(n.map((x) => x.type))).toEqual(new Set(["like", "comment", "follow", "sale"]));
});

test("getUnreadNotificationCount counts the notifications not yet read", async () => {
  const n = await getNotifications();
  expect(await getUnreadNotificationCount()).toBe(n.filter((x) => !x.read).length);
  expect(await getUnreadNotificationCount()).toBe(3);
});

test("getCurrentUser also returns the posts she liked", async () => {
  const me = await getCurrentUser();
  expect(me.liked.map((p) => p.id)).toEqual(["post-1", "post-2"]);
});

test("getCreators lists other creators, most followed first", async () => {
  const creators = await getCreators();
  expect(creators.map((c) => c.username)).toEqual([
    "regarsport_official",
    "dewi.renang",
    "dimas.mancing",
    "gowes.bandung",
    "tim.voli.garuda",
    "nadia.yoga",
    "andi.futsal",
    "fajar.trail",
    "putri.tenis",
    "rina.run",
    "ayu.badminton",
    "lina.senam",
    "raka.basket",
    "bayu.mancing",
    "budi.sepeda",
    "sinta.foto",
  ]);
});
