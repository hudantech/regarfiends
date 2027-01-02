import { act, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { POST } from "@/app/api/konten/route";
import ActionRail from "@/components/feed/ActionRail";
import Feed from "@/components/feed/Feed";
import CommentBar from "@/components/feed/CommentBar";
import { GET as GET_KOMENTAR } from "@/app/api/komentar/route";
import EditProfilForm from "@/components/profil/EditProfilForm";
import FollowButton from "@/components/profil/FollowButton";
import { MyIdentity, MyUsername } from "@/components/profil/MyProfile";
import { buangKomentar, muatBalasan, muatKomentar, useUtas } from "@/lib/komentar-store";
import { clearProfileEdit, saveProfileEdit } from "@/lib/profile-edit";
import FollowList from "@/components/profil/FollowList";
import ProfilTabs from "@/components/profil/ProfilTabs";
import UnggahFlow from "@/components/unggah/UnggahFlow";
import { cariKonten, getCreatorProfile, getCurrentUser, getEarningsDetail, getExploreFeed, getFeed, getFollowers, getFollowing, getPost, getUnreadNotificationCount, searchCreators } from "@/lib/data";
import { getFeedPage, getFeedProps, getNotifPage, getTontonanProps, getUnggahCatalog } from "@/lib/data/halaman";
import { isSignedIn } from "@/lib/session";
import { keluar } from "@/lib/session-actions";
import MasukForm from "@/components/session/MasukForm";
import { setLoginPassword, setSignedIn } from "@/lib/session-client";
import type { FeedItem, KomentarApi, Product } from "@/lib/types";

// Web yang tersambung ke backend (API_URL diisi). Backend-nya sendiri diuji di repo api.

const actions = vi.hoisted(() => ({ aturSuka: vi.fn(), aturSimpan: vi.fn(), aturIkuti: vi.fn(), catatBagikan: vi.fn(), hapusKonten: vi.fn(), segarkanHalaman: vi.fn(), tulisKomentar: vi.fn(), hapusKomentar: vi.fn(), aturSukaKomentar: vi.fn(), simpanProfil: vi.fn() }));
vi.mock("@/lib/feed-actions", () => actions);
const kue = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (k: string) => (kue.has(k) ? { value: kue.get(k) } : undefined), set: (k: string, v: string) => void kue.set(k, v), delete: (k: string) => void kue.delete(k) }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), redirect: vi.fn(), unstable_rethrow: vi.fn() }));

const fetchMock = vi.fn<typeof fetch>();
let dummy: FeedItem[];
let onIntersect: IntersectionObserverCallback;

beforeEach(async () => {
  vi.unstubAllEnvs();
  dummy = await getFeed();
  kue.clear();
  kue.set("rf_sesi", "token-sari");
  setSignedIn(true);
  setLoginPassword(false);
  for (const fn of Object.values(actions)) fn.mockReset().mockResolvedValue({ ok: true });
  push.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("API_URL", "http://api.test");
  vi.stubEnv("API_KEY", "rahasia");
  URL.createObjectURL = vi.fn(() => `blob:${Math.random()}`);
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  globalThis.IntersectionObserver = class {
    constructor(cb: IntersectionObserverCallback) {
      onIntersect = cb;
    }
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
});

const live = (id: string, more: Partial<FeedItem> = {}): FeedItem => ({ ...dummy[0], id, likes: 10, viewer: { liked: false, saved: false, following: false, own: false }, ...more });
const produk: Product = { code: "DS1", name: "Desain 1", price: 90000, category: "Jersey", categoryId: "jenis-1", kind: "custom" };
/** Jawaban backend per alamat; alamat lain 404. */
const jawab = (peta: Record<string, unknown>) =>
  fetchMock.mockImplementation(async (url) => {
    const { pathname } = new URL(String(url), "http://web.test");
    return pathname in peta ? Response.json(peta[pathname]) : Response.json({ message: "tidak ada" }, { status: 404 });
  });

test("requests carry the key and the signed-in user; guests are anonymous", async () => {
  jawab({ "/v1/feed": { items: [], nextCursor: null } });
  await getFeedPage("teman", "abc");
  const [url, init] = fetchMock.mock.calls[0];
  expect(String(url)).toBe("http://api.test/v1/feed?tab=teman&cursor=abc");
  expect(init?.headers).toMatchObject({ "x-api-key": "rahasia", authorization: "Bearer token-sari" });
  kue.clear();
  await getFeedPage("untukmu");
  expect(fetchMock.mock.calls[1][1]?.headers).not.toHaveProperty("authorization");
});

test("a missing post is undefined; a broken backend is an error, not dummy data", async () => {
  jawab({});
  expect(await getPost("x")).toBeUndefined();
  fetchMock.mockImplementation(async () => Response.json({}, { status: 500 }));
  await expect(getPost("post-1")).rejects.toThrow();
});

test("notifications come from the backend with readable text; guests have none", async () => {
  const n = (id: string, type: string, more = {}) => ({ id, type, actor: "dimas", postId: "a", media: null, body: null, createdAt: new Date().toISOString(), read: true, ...more });
  const items = [
    n("5", "suka", { media: "foto", read: false }),
    n("4", "komentar", { body: "Keren" }),
    n("3", "balasan", { body: "a".repeat(81) }),
    n("2", "suka_komentar", { body: "Hai" }),
    n("1", "ikuti"),
  ];
  jawab({ "/v1/sesi": { username: "sari.lari" }, "/v1/notifikasi": { items }, "/v1/notifikasi/jumlah": { unread: 4 } });
  const page = await getNotifPage();
  expect(page.sampai).toBe("5");
  expect(page.items.map((x) => [x.type, x.text])).toEqual([
    ["like", "menyukai fotomu"],
    ["comment", 'berkomentar: "Keren"'],
    ["comment", `membalas komentarmu: "${"a".repeat(80)}…"`],
    ["like", 'menyukai komentarmu: "Hai"'],
    ["follow", "mulai mengikutimu"],
  ]);
  expect(page.items[0].time).toBe("Baru saja");
  expect(await getUnreadNotificationCount()).toBe(4);

  jawab({ "/v1/sesi": { username: "sari.lari" }, "/v1/notifikasi": { items: items.slice(1) } });
  expect((await getNotifPage()).sampai).toBeUndefined();
  vi.spyOn(console, "error").mockImplementationOnce(() => {});
  expect(await getUnreadNotificationCount()).toBe(0); // Backend gagal: menu tetap tampil.
  kue.clear();
  expect(await getNotifPage()).toEqual({ items: [] });
});

test("likes are saved, and undone on screen when saving fails", async () => {
  const u = userEvent.setup();
  actions.aturSuka.mockResolvedValueOnce({ ok: true }).mockResolvedValueOnce({ ok: false, message: "gagal" });
  render(<ActionRail item={live("a", { viewer: { liked: true, saved: false, following: false, own: false } })} />);
  await u.click(screen.getByRole("button", { name: "Batal suka" }));
  expect(actions.aturSuka).toHaveBeenLastCalledWith("a", false);
  expect(screen.getByText("9")).toBeInTheDocument();
  await u.click(screen.getByRole("button", { name: "Suka" }));
  await waitFor(() => expect(screen.getByRole("button", { name: "Suka" })).toBeInTheDocument());
  expect(screen.getByText("9")).toBeInTheDocument();
});

test("Mengikuti and Pengikut come from the backend; the button saves, and is undone when saving fails", async () => {
  const items = [{ creator: { ...dummy[0].creator, username: "budi", viewer: { following: false } }, iFollow: false, followsMe: true }];
  fetchMock.mockImplementation(async () => Response.json({ items }));
  expect(await getFollowing()).toEqual(items);
  expect(await getFollowers()).toEqual(items);
  expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual(["http://api.test/v1/me/mengikuti", "http://api.test/v1/me/pengikut"]);

  render(<FollowList kind="pengikut" items={items} />);
  await userEvent.click(screen.getByRole("button", { name: "Ikuti @budi" }));
  expect(actions.aturIkuti).toHaveBeenCalledWith("budi", true);
  expect(screen.getByRole("button", { name: "Berhenti mengikuti @budi" })).toHaveTextContent("Teman");

  actions.aturIkuti.mockResolvedValue({ ok: false, message: "gagal" });
  await userEvent.click(screen.getByRole("button", { name: "Berhenti mengikuti @budi" }));
  expect(actions.aturIkuti).toHaveBeenLastCalledWith("budi", false);
  await waitFor(() => expect(screen.getByRole("button", { name: "Berhenti mengikuti @budi" })).toBeInTheDocument());
});

test("the feed loads its next page near the end, and Mengikuti is refetched when opened", async () => {
  jawab({ "/v1/feed": { items: ["a", "b", "c", "d", "e"].map((id) => live(id)), nextCursor: "c1" } });
  render(<Feed {...await getFeedProps()} />);
  fetchMock.mockReset().mockImplementation(async (url) => Response.json({ items: [live(String(url).includes("mengikuti") ? "z" : "f"), live("a")], nextCursor: null }));
  expect(fetchMock).not.toHaveBeenCalled();

  const target = document.querySelector('[data-index="3"]')!;
  await act(async () => onIntersect([{ isIntersecting: true, target } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
  expect(String(fetchMock.mock.calls[0][0])).toBe("/api/feed?tab=untukmu&cursor=c1");
  await waitFor(() => expect(document.getElementById("f")).not.toBeNull());
  expect(document.querySelectorAll('[data-feed-tab="Untukmu"] section')).toHaveLength(6);

  await userEvent.click(screen.getByRole("button", { name: "Mengikuti" }));
  expect(String(fetchMock.mock.calls[1][0])).toBe("/api/feed?tab=mengikuti");
  await waitFor(() => expect(document.querySelectorAll('[data-feed-tab="Mengikuti"] section')).toHaveLength(2));
});

test("Profil lists drafts from the backend and deletes them there", async () => {
  const draft = live("k-d", { caption: "Masih draf", media: { kind: "carousel", images: ["/unggahan/a.jpg"] }, products: [{ ...produk, commission: 3000 }] });
  jawab({ "/v1/me": { creator: dummy[0].creator, posts: [live("mine")], liked: [], drafts: [draft] } });
  const me = await getCurrentUser();
  expect(me.drafts?.[0]).toMatchObject({ id: "k-d", productCode: "DS1", commission: 3000, urls: ["/unggahan/a.jpg"], media: { kind: "carousel", count: 1 } });
  const u = userEvent.setup();
  render(<ProfilTabs {...me} />);
  expect(screen.getByTestId("profile-tile")).toHaveAttribute("href", "/p/mine");
  await u.click(screen.getByRole("tab", { name: /Draft/ }));
  await u.click(screen.getByRole("button", { name: "Hapus draft Masih draf" }));
  expect(actions.hapusKonten).toHaveBeenCalledWith("k-d");
});

const kirimanTerakhir = async () => {
  const [url, init] = fetchMock.mock.lastCall!;
  const form = init!.body as FormData;
  return { url, method: init!.method, media: form.getAll("media").length, data: JSON.parse(form.get("data") as string) };
};

test("publishing sends the product chosen in RegarMarket, commission, media and caption", async () => {
  jawab({ "/v1/template-desain/ds1": produk, "/v1/template-desain": { items: [] } });
  const catalog = await getUnggahCatalog(["ds1"]);
  const u = userEvent.setup({ applyAccept: false });
  render(<UnggahFlow catalog={catalog} ownPosts={[]} drafts={[]} produk="ds1" />);
  await u.selectOptions(screen.getByLabelText(/Komisi per pesanan/), "4000");
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  await u.upload(screen.getByLabelText("Pilih foto atau video"), new File(["x"], "a.jpg", { type: "image/jpeg" }));
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  await u.type(screen.getByLabelText("Caption"), "Nyaman");

  fetchMock.mockImplementation(async () => Response.json({ message: "Produk ini tidak bisa ditautkan." }, { status: 400 }));
  await u.click(screen.getByRole("button", { name: "Unggah" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("tidak bisa ditautkan");

  fetchMock.mockImplementation(async () => Response.json({ id: "k-1" }, { status: 201 }));
  await u.click(screen.getByRole("button", { name: "Unggah" }));
  expect(await screen.findByText("Konten terbit.")).toBeInTheDocument();
  expect(await kirimanTerakhir()).toMatchObject({ url: "/api/konten", method: "POST", media: 1, data: { status: "published", productCode: "DS1", commission: 4000, caption: "Nyaman" } });
  await waitFor(() => expect(push).toHaveBeenCalledWith("/p/k-1"), { timeout: 3000 });
  expect(actions.segarkanHalaman).toHaveBeenCalled();
});

test("a resumed draft keeps its stored media instead of sending it again", async () => {
  const draft = live("k-d", { caption: "Lanjut", media: { kind: "carousel", images: ["/unggahan/a.jpg"] }, products: [{ ...produk, commission: 3000 }] });
  jawab({ "/v1/me": { creator: dummy[0].creator, posts: [], liked: [], drafts: [draft] } });
  const { drafts } = await getCurrentUser();
  fetchMock.mockImplementation(async (url) => (url === "/unggahan/a.jpg" ? new Response("x", { headers: { "content-type": "image/jpeg" } }) : Response.json({ id: "k-d" })));
  render(<UnggahFlow catalog={{ segments: [], categories: [], products: [produk], barcodes: [] }} ownPosts={[]} drafts={drafts} draftId="k-d" />);
  expect(await screen.findByTestId("preview")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Unggah" }));
  expect(await screen.findByText("Konten terbit.")).toBeInTheDocument();
  expect(await kirimanTerakhir()).toMatchObject({ url: "/api/konten/k-d", method: "PUT", media: 0, data: { status: "published", commission: 3000 } });
});

test("the upload route refuses guests before reading the file", async () => {
  jawab({ "/v1/sesi": { username: null } });
  const res = await POST(new Request("http://web.test/api/konten", { method: "POST", body: "x" }));
  expect(res.status).toBe(401);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("signing in: a wrong password is explained, a right one stores the token, and Keluar ends it", async () => {
  kue.clear();
  vi.stubEnv("LOGIN_PASSWORD", "1");
  setLoginPassword(true);
  const u = userEvent.setup();
  render(<MasukForm />);
  await u.type(screen.getByLabelText("Username atau email"), "sari.lari");
  await u.type(screen.getByLabelText("Password"), "salah");
  fetchMock.mockImplementation(async () => Response.json({ message: "Username atau password salah." }, { status: 401 }));
  await u.click(screen.getByRole("button", { name: "Masuk" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Username atau password salah.");
  expect(kue.size).toBe(0);
  expect(screen.getByLabelText("Username atau email")).toHaveValue("sari.lari");
  expect(screen.getByLabelText("Password")).toHaveValue("");

  // user-event tidak tahu form-nya sudah direset React.
  await u.clear(screen.getByLabelText("Password"));
  await u.type(screen.getByLabelText("Password"), "benar");
  fetchMock.mockImplementation(async () => Response.json({ username: "sari.lari", token: "t-baru", maxAge: 60 }, { status: 201 }));
  await u.click(screen.getByRole("button", { name: "Masuk" }));
  await waitFor(() => expect(kue.get("rf_sesi")).toBe("t-baru"));
  expect(JSON.parse(fetchMock.mock.lastCall![1]!.body as string)).toEqual({ username: "sari.lari", password: "benar" });

  fetchMock.mockReset().mockImplementation(async () => new Response(null, { status: 204 }));
  await keluar();
  expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: "DELETE", headers: { authorization: "Bearer t-baru" } });
  expect(kue.size).toBe(0);
});

test("an expired token, or the old prototype cookie, counts as signed out", async () => {
  jawab({ "/v1/sesi": { username: null } });
  expect(await isSignedIn()).toBe(false);
  jawab({ "/v1/sesi": { username: "sari.lari" } });
  expect(await isSignedIn()).toBe(true);
});

const komentar = (id: string, more: Partial<KomentarApi> = {}): KomentarApi => ({ id, parentId: null, username: "dimas", displayName: "Dimas", verified: false, body: `isi ${id}`, createdAt: new Date().toISOString(), likes: 2, replies: 0, liked: false, own: false, ...more });
const saya = { username: "sari.lari", displayName: "Sari" };

test("comments: load with the sheet, unfold replies, like, reply, and delete in the backend", async () => {
  const u = userEvent.setup();
  fetchMock.mockImplementation(async (url) =>
    String(url).includes("balasan=")
      ? Response.json({ items: [komentar("11", { parentId: "1", body: "balasan lama" })], nextCursor: null })
      : Response.json({ items: [komentar("1", { replies: 1 }), komentar("2", { liked: true })], nextCursor: null, total: 3 }),
  );
  render(<ActionRail item={live("kom-a", { comments: 9 })} me={saya} />);
  expect(fetchMock).not.toHaveBeenCalled();
  await u.click(screen.getByRole("button", { name: "Komentar" }));
  const sheet = screen.getByRole("dialog", { name: /komentar$/ });
  expect(within(sheet).queryByText("Belum ada komentar")).toBeNull(); // Masih memuat.
  expect(await within(sheet).findByText("isi 1")).toBeInTheDocument();
  expect(sheet).toHaveAccessibleName("3 komentar");

  await u.click(within(sheet).getByRole("button", { name: "Lihat 1 balasan" }));
  expect(await within(sheet).findByText("balasan lama")).toBeInTheDocument();
  await u.click(within(sheet).getByRole("button", { name: "Batal suka komentar" }));
  expect(actions.aturSukaKomentar).toHaveBeenCalledWith("2", false);

  // Gagal terkirim: tulisannya tidak hilang.
  const input = within(sheet).getByRole("textbox", { name: "Tulis komentar" });
  await u.click(within(sheet).getAllByRole("button", { name: "Balas @dimas" })[0]);
  actions.tulisKomentar.mockResolvedValueOnce({ ok: false, message: "gagal" });
  await u.type(input, "Siap{Enter}");
  await waitFor(() => expect(actions.tulisKomentar).toHaveBeenCalledWith("kom-a", "Siap", "1"));
  expect(input).toHaveValue("Siap");

  actions.tulisKomentar.mockResolvedValueOnce({ ok: true, komentar: { ...komentar("12", { parentId: "1", body: "Siap", own: true, username: "sari.lari" }), total: 4 } });
  await u.type(input, "{Enter}");
  await waitFor(() => expect(input).toHaveValue(""));
  const thread = within(sheet).getByRole("list", { name: "Balasan untuk @dimas" });
  expect(within(thread).getByText("Siap")).toBeInTheDocument();
  expect(sheet).toHaveAccessibleName("4 komentar");
  expect(localStorage.getItem("rf_komentar")).toBeNull();

  actions.hapusKomentar.mockResolvedValueOnce({ ok: true, total: 3 });
  await u.click(within(thread).getByRole("button", { name: "Hapus" }));
  await u.click(within(thread).getByRole("button", { name: "Hapus komentar" }));
  expect(actions.hapusKomentar).toHaveBeenCalledWith("12");
  await waitFor(() => expect(within(sheet).queryByText("Siap")).toBeNull());
  expect(sheet).toHaveAccessibleName("3 komentar");
});

test("comments: an ended session asks to sign in again and keeps the text", async () => {
  fetchMock.mockImplementation(async () => Response.json({ items: [komentar("1")], nextCursor: null, total: 1 }));
  actions.tulisKomentar.mockResolvedValueOnce({ ok: false, message: "Masuk dulu", status: 401 });
  render(<ActionRail item={live("kom-d")} me={saya} />);
  await userEvent.click(screen.getByRole("button", { name: "Komentar" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Tulis komentar" }), "Halo{Enter}");
  expect(await screen.findByRole("dialog", { name: "Masuk untuk berkomentar" })).toBeInTheDocument();
  act(() => setSignedIn(true));
  expect(await screen.findByRole("textbox", { name: "Tulis komentar" })).toHaveValue("Halo");
});

test("comments: a reply deleted while replies load does not come back", async () => {
  let lepas = () => {};
  const tahan = new Promise<void>((r) => (lepas = r));
  const halaman = (items: KomentarApi[], total = 3) => Response.json({ items, nextCursor: null, total });
  fetchMock.mockImplementation(async () => halaman([komentar("1", { replies: 2 })]));
  await muatKomentar("kom-e");
  let ke = 0;
  fetchMock.mockImplementation(async () => {
    if (++ke > 1) return halaman([komentar("11")]);
    await tahan;
    return halaman([komentar("11"), komentar("12", { own: true })]);
  });
  const memuat = muatBalasan("kom-e", "1");
  actions.hapusKomentar.mockResolvedValueOnce({ ok: true, total: 2 });
  await buangKomentar("kom-e", "12");
  lepas();
  await memuat;
  const { result } = renderHook(() => useUtas("kom-e"));
  expect(result.current.items[0].replies.map((r) => r.id)).toEqual(["11"]);
  expect(result.current.items[0].replyCount).toBe(1);
});

test("comments: the next page loads near the end; guests can read, and liking asks to sign in", async () => {
  act(() => setSignedIn(false));
  fetchMock.mockImplementation(async (url) => Response.json(String(url).includes("cursor=c1") ? { items: [komentar("2")], nextCursor: null, total: 2 } : { items: [komentar("1")], nextCursor: "c1", total: 2 }));
  render(<ActionRail item={live("kom-b")} />);
  await userEvent.click(screen.getByRole("button", { name: "Komentar" }));
  const sheet = screen.getByRole("dialog", { name: /komentar$/ });
  await within(sheet).findByText("isi 1");
  await act(async () => onIntersect([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
  expect(await within(sheet).findByText("isi 2")).toBeInTheDocument();
  await userEvent.click(within(sheet).getAllByRole("button", { name: "Suka komentar" })[0]);
  expect(actions.aturSukaKomentar).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog", { name: "Masuk untuk berkomentar" })).toBeInTheDocument();
});

test("the comment route forwards to the backend, and needs a post or a comment", async () => {
  jawab({ "/v1/posts/a%2Fb/comments": { items: [], nextCursor: null, total: 0 } });
  const minta = async (q: string) => GET_KOMENTAR({ nextUrl: new URL(`http://web.test/api/komentar?${q}`) } as unknown as Parameters<typeof GET_KOMENTAR>[0]);
  expect(await (await minta("konten=a%2Fb&cursor=x")).json()).toMatchObject({ total: 0 });
  expect(String(fetchMock.mock.calls[0][0])).toBe("http://api.test/v1/posts/a%2Fb/comments?cursor=x");
  expect((await minta("")).status).toBe(404);
  expect((await minta("balasan=9")).status).toBe(404);
});

test("edit profile sends only what changed; a taken username is shown at its field", async () => {
  const u = userEvent.setup();
  // Username lama dari RegarMarket boleh di luar aturan selama tidak diubah.
  const creator = { ...dummy[0].creator, username: "Sari-01", displayName: "Sari", bio: "Halo", avatar: "/unggahan/a.jpg" };
  saveProfileEdit({ username: "demo", displayName: "Demo", bio: "", photo: null });
  render(<EditProfilForm creator={creator} taken={[]} online />);
  expect(screen.getByLabelText("Nama")).toHaveValue("Sari");
  await u.click(screen.getByRole("button", { name: "Hapus foto" }));
  await u.type(screen.getByLabelText("Bio"), " semua");
  await u.click(screen.getByRole("button", { name: "Simpan" }));
  expect(actions.simpanProfil).toHaveBeenCalledWith({ bio: "Halo semua", photo: null });
  await waitFor(() => expect(push).toHaveBeenCalledWith("/profil"));

  push.mockReset();
  actions.simpanProfil.mockResolvedValueOnce({ ok: false, message: "dipakai", status: 409 });
  await u.clear(screen.getByLabelText("Username"));
  await u.type(screen.getByLabelText("Username"), "dimas");
  await u.click(screen.getByRole("button", { name: "Simpan" }));
  expect(await screen.findByText("Username ini sudah dipakai akun lain.")).toBeInTheDocument();
  expect(push).not.toHaveBeenCalled();

  // Perubahan prototipe di perangkat tidak menimpa data akun asli.
  const { container } = render(
    <>
      <MyUsername fallback="sari" online />
      <MyIdentity creator={creator} online />
    </>,
  );
  expect(container).toHaveTextContent("@sari");
  expect(container).not.toHaveTextContent("Demo");
  expect(container.querySelector("img")).toHaveAttribute("src", "/unggahan/a.jpg");
  clearProfileEdit();
});

test("creator profile, search, and Jelajahi come from the backend; Ikuti there is saved", async () => {
  const entry = { creator: { ...dummy[0].creator, username: "budi", viewer: { following: false } }, iFollow: false, followsMe: true };
  jawab({ "/v1/users/budi": { ...entry, own: false, posts: [live("p1")] }, "/v1/jelajah": { items: [live("j1")] }, "/v1/cari": { items: [entry] } });
  expect(await getCreatorProfile("budi")).toMatchObject({ own: false, followsMe: true, posts: [{ id: "p1" }] });
  expect(await getCreatorProfile("tidak-ada")).toBeUndefined();
  expect((await getExploreFeed()).map((p) => p.id)).toEqual(["j1"]);
  await cariKonten("#lari pagi");
  expect(String(fetchMock.mock.lastCall![0])).toBe("http://api.test/v1/cari?q=%23lari+pagi");
  expect(await searchCreators("budi")).toEqual([entry]);
  expect(String(fetchMock.mock.lastCall![0])).toBe("http://api.test/v1/cari?q=budi&jenis=akun");

  render(<FollowButton username="budi" iFollow={false} followsMe live />);
  await userEvent.click(screen.getByRole("button", { name: "Ikuti @budi" }));
  expect(actions.aturIkuti).toHaveBeenCalledWith("budi", true);
  expect(screen.getByRole("button", { name: "Berhenti mengikuti @budi" })).toHaveTextContent("Teman");
});

test("new comments are written as the signed-in account, and real accounts see no sample earnings", async () => {
  jawab({ "/v1/sesi": { username: "sari.baru", displayName: "Sari Baru", avatar: "/unggahan/s.jpg", verified: false } });
  const { me, catalog } = await getTontonanProps();
  expect(me).toMatchObject({ username: "sari.baru", avatar: "/unggahan/s.jpg" });
  expect(catalog.products).toEqual([]);
  const { container } = render(<CommentBar item={live("kom-c")} me={me} />);
  expect(container.querySelector("img")).toHaveAttribute("src", "/unggahan/s.jpg");
  kue.clear();
  expect((await getTontonanProps()).me.username).toBe("kamu");
  expect(await getEarningsDetail()).toEqual({ earnings: { monthTotal: 0, pending: 0, withdrawable: 0, inTransfer: 0 }, history: [] });
});
