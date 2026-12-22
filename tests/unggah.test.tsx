import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import UnggahFlow from "@/components/unggah/UnggahFlow";
import { getCatalog } from "@/lib/data";
import { deleteMyPost, getMyPosts, saveMyPost, type StoredPost } from "@/lib/my-posts/store";
import type { Catalog } from "@/lib/unggah/rules";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

let catalog: Catalog;
beforeAll(async () => {
  catalog = await getCatalog();
});
beforeEach(async () => {
  push.mockReset();
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
  localStorage.clear();
  for (const p of getMyPosts()) await deleteMyPost(p.id);
});
afterEach(() => vi.useRealTimers());

const user = () => userEvent.setup({ applyAccept: false });
const video = () => new File(["x"], "a.mp4", { type: "video/mp4" });
const ui = (props: Partial<Parameters<typeof UnggahFlow>[0]> = {}) => <UnggahFlow catalog={catalog} ownPosts={[]} {...props} />;

const panel = (name: string) => within(screen.getByRole("dialog", { name }));

/** Mulai: pilih video → layar Posting. */
async function pickMedia(u: ReturnType<typeof user>) {
  await u.upload(screen.getByLabelText("Pilih foto atau video"), video());
}

async function linkHoodie(u: ReturnType<typeof user>) {
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan/ }));
  await u.click(screen.getByRole("button", { name: "Template desain" }));
  await u.type(panel("Keranjang belanja").getByLabelText("Cari produk"), "Hoodie Running");
  await u.click(panel("Keranjang belanja").getByRole("button", { name: /Hoodie Running Edition 3/ }));
}

async function chooseLari(u: ReturnType<typeof user>) {
  await u.click(screen.getByRole("button", { name: /Segmen/ }));
  await u.click(panel("Pilih segmen").getByRole("button", { name: /Lari/ }));
}

test("upload starts by choosing media, like a regular post", async () => {
  const u = user();
  render(ui());
  expect(screen.getByText("Unggah konten")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Tambahkan tautan/ })).toBeNull();
  await pickMedia(u);
  expect(screen.getByTestId("preview")).toBeInTheDocument();
  expect(screen.getByLabelText("Deskripsi")).toBeInTheDocument();
  expect(screen.queryByLabelText(/Judul/)).toBeNull();
});

test("several photos preview as a swipeable carousel on the Posting screen", async () => {
  const u = user();
  render(ui());
  const photo = (n: string) => new File(["x"], `${n}.jpg`, { type: "image/jpeg" });
  await u.upload(screen.getByLabelText("Pilih foto atau video"), [photo("a"), photo("b"), photo("c")]);
  const preview = within(screen.getByTestId("preview"));
  expect(preview.getAllByRole("img", { name: /Pratinjau foto/ })).toHaveLength(3);
  expect(preview.getByText("1/3")).toBeInTheDocument();
  expect(screen.getAllByTestId("carousel-dot")).toHaveLength(3);
  expect(screen.getByText("Geser untuk melihat semua foto")).toBeInTheDocument();
  expect(screen.getByLabelText("Pilih foto atau video")).toBeInTheDocument();
});

test("the Posting screen marks Tambahkan tautan and Segmen as required", async () => {
  const u = user();
  render(ui());
  await pickMedia(u);
  const link = screen.getByRole("button", { name: /Tambahkan tautan/ });
  expect(link).toHaveTextContent("Wajib");
  expect(screen.getByRole("button", { name: /Segmen/ })).toBeDisabled();
  expect(screen.getByRole("button", { name: /Segmen/ })).toHaveTextContent("Pilih produk dulu");
  await u.click(screen.getByRole("button", { name: "Terbitkan" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Tambahkan tautan produk terlebih dahulu.");
});

test("testimoni card, plain content and ready stock are gone", async () => {
  const u = user();
  render(ui());
  expect(screen.queryByText(/Testimoni pengguna/)).toBeNull();
  expect(screen.queryByText(/tanpa keranjang/)).toBeNull();
  await pickMedia(u);
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan/ }));
  await u.click(screen.getByRole("button", { name: "Template desain" }));
  expect(screen.queryByText(/Ready Stok/)).toBeNull();
  await u.type(panel("Keranjang belanja").getByLabelText("Cari produk"), "Jersey Teal");
  expect(screen.getByText(/Produk tidak ditemukan/)).toBeInTheDocument();
});

test("search and category chips narrow the list; long lists load more on demand", async () => {
  const u = user();
  render(ui());
  await pickMedia(u);
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan/ }));
  await u.click(screen.getByRole("button", { name: "Template desain" }));
  const grid = () => within(screen.getByRole("list", { name: "Hasil produk" }));
  expect(grid().getAllByRole("listitem")).toHaveLength(12);
  await u.click(screen.getByRole("button", { name: /Tampilkan lebih banyak/ }));
  expect(grid().getAllByRole("listitem").length).toBeGreaterThan(12);
  await u.click(within(screen.getByRole("list", { name: "Kategori produk" })).getByRole("button", { name: "Jaket Olahraga" }));
  expect(grid().getAllByRole("listitem").length).toBeLessThanOrEqual(12);
  await u.type(screen.getByLabelText("Cari produk"), "Hoodie");
  expect(grid().getByRole("button", { name: /Hoodie Running Edition 3/ })).toBeInTheDocument();
  await u.clear(screen.getByLabelText("Cari produk"));
  await u.type(screen.getByLabelText("Cari produk"), "zzz-tidak-ada");
  expect(screen.getByText(/Produk tidak ditemukan/)).toBeInTheDocument();
});

test("linking a product closes the cart; Segmen offers only its segments; publishing saves the keranjang", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  render(ui());
  await pickMedia(u);
  await linkHoodie(u);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("button", { name: /Tambahkan tautan/ })).toHaveTextContent("Hoodie Running Edition 3");
  await u.click(screen.getByRole("button", { name: "Terbitkan" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih segmen untuk kontenmu.");
  await u.click(screen.getByRole("button", { name: /Segmen/ }));
  expect(within(screen.getByRole("list", { name: "Segmen" })).getAllByRole("button")).toHaveLength(1);
  await u.click(panel("Pilih segmen").getByRole("button", { name: /Lari/ }));
  expect(screen.getByRole("button", { name: /Segmen/ })).toHaveTextContent("Lari");
  await u.click(screen.getByRole("button", { name: "Terbitkan" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Tulis caption terlebih dahulu.");
  await u.type(screen.getByLabelText("Deskripsi"), "Lari pagi bareng tim{Enter}Seru!");
  await u.click(screen.getByRole("button", { name: "Terbitkan" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Konten terbit.");
  const [saved] = getMyPosts();
  expect(saved).toMatchObject({ title: "Lari pagi bareng tim", caption: "Seru!", status: "published", productCode: "DSSBLM184866", segmentId: "olahraga--lari", withBasket: true });
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalledWith(`/#${saved.id}`);
});

test("media must be a photo or video under 100 MB", async () => {
  const u = user();
  render(ui());
  await u.upload(screen.getByLabelText("Pilih foto atau video"), new File(["x"], "a.pdf", { type: "application/pdf" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih foto/video di bawah 100 MB.");
  await pickMedia(u);
  const big = new File(["x"], "b.mp4", { type: "video/mp4" });
  Object.defineProperty(big, "size", { value: 101 * 1024 * 1024 });
  await u.upload(screen.getByLabelText("Pilih foto atau video"), big);
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih foto/video di bawah 100 MB.");
});

test("Scan barcode reads a packing code and fills product, segment and order", async () => {
  const u = user();
  render(ui());
  await pickMedia(u);
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan/ }));
  await u.click(screen.getByRole("button", { name: "Scan barcode" }));
  const sheet = within(screen.getByRole("dialog", { name: "Pindai barcode packing" }));
  await u.type(sheet.getByLabelText("Kode barcode produk/packing"), "XYZ");
  await u.click(sheet.getByRole("button", { name: "Baca kode" }));
  expect(sheet.getByRole("alert")).toHaveTextContent("Kode tidak dikenali.");
  await u.clear(sheet.getByLabelText("Kode barcode produk/packing"));
  await u.type(sheet.getByLabelText("Kode barcode produk/packing"), "RGR-PO-261001");
  await u.click(sheet.getByRole("button", { name: "Baca kode" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByText(/PO-261001/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Segmen/ })).toHaveTextContent("Lari");
});

test("Tambahkan tautan offers two sources side by side; the cart page has no scan icon", async () => {
  const u = user();
  render(ui());
  await pickMedia(u);
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan/ }));
  const sheet = within(screen.getByRole("dialog", { name: "Tambah dari" }));
  expect(sheet.getAllByRole("button").map((b) => b.textContent)).toEqual(
    expect.arrayContaining(["Template desain", "Pernah saya sematkan", "Scan barcode"]),
  );
  expect(sheet.queryByText(/dibeli/)).toBeNull();
  await u.click(sheet.getByRole("button", { name: "Template desain" }));
  expect(panel("Keranjang belanja").queryByRole("button", { name: "Pindai barcode packing" })).toBeNull();
});

test("Pernah saya sematkan lists only products from your own posts", async () => {
  const u = user();
  const own = { segmentId: "olahraga--lari", kind: "custom" as const, status: "published" as const, productCode: "DSSBLM184866", withBasket: true };
  render(ui({ ownPosts: [own] }));
  await pickMedia(u);
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan/ }));
  await u.click(screen.getByRole("button", { name: "Pernah saya sematkan" }));
  const rows = panel("Pernah saya sematkan").getAllByTestId("product-row");
  expect(rows).toHaveLength(1);
  await u.click(within(rows[0]).getByRole("button", { name: /Hoodie Running Edition 3/ }));
  expect(screen.getByRole("button", { name: /Tambahkan tautan/ })).toHaveTextContent("Hoodie Running Edition 3");
});

test("Pernah saya sematkan is empty before your first pinned post", async () => {
  const u = user();
  render(ui());
  await pickMedia(u);
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan/ }));
  await u.click(screen.getByRole("button", { name: "Pernah saya sematkan" }));
  expect(screen.getByText(/Belum ada produk yang pernah kamu sematkan/)).toBeInTheDocument();
});

test("a barcode in the link opens the Posting screen already filled", () => {
  render(ui({ barcode: "RGR-PO-261001" }));
  expect(screen.getByText(/PO-261001/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Segmen/ })).toHaveTextContent("Lari");
  expect(screen.getByText("Pilih media")).toBeInTheDocument();
});

test("saving a draft keeps it out of coverage and goes to Profil", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  render(ui());
  await pickMedia(u);
  await linkHoodie(u);
  await chooseLari(u);
  await u.type(screen.getByLabelText("Deskripsi"), "Belum selesai");
  await u.click(screen.getByRole("button", { name: "Draf" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Draft tersimpan; belum dihitung sebagai kategori tercakup.");
  expect(getMyPosts()[0]).toMatchObject({ status: "draft", title: "Belum selesai", withBasket: true });
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalledWith("/profil");
});

test("a draft resumes on the Posting screen with its rows filled", async () => {
  const draft: StoredPost = {
    id: "rf-draft",
    status: "draft",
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
    title: "Draft lari",
    caption: "cerita",
    media: null,
  };
  await saveMyPost(draft);
  render(ui({ draftId: "rf-draft" }));
  expect(screen.getByLabelText("Deskripsi")).toHaveValue("Draft lari\ncerita");
  expect(screen.queryByLabelText(/Judul/)).toBeNull();
  expect(screen.getByRole("button", { name: /Tambahkan tautan/ })).toHaveTextContent("Hoodie Running Edition 3");
  expect(screen.getByRole("button", { name: /Segmen/ })).toHaveTextContent("Lari");
});

test("nothing on the page reads like a mock-up", async () => {
  const u = user();
  const { container } = render(ui());
  expect(container.textContent).not.toMatch(/demo|contoh|simulasi|prototype|dummy/i);
  await pickMedia(u);
  await linkHoodie(u);
  await chooseLari(u);
  expect(container.textContent).not.toMatch(/demo|contoh|simulasi|prototype|dummy/i);
});

test("product step is a shopping-cart list: commission estimate, Tambah → Dipilih, dismissible info", async () => {
  const u = user();
  render(ui());
  await pickMedia(u);
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan/ }));
  await u.click(screen.getByRole("button", { name: "Template desain" }));
  expect(screen.getByRole("heading", { name: "Keranjang belanja" })).toBeInTheDocument();
  await u.type(screen.getByLabelText("Cari produk"), "Hoodie Running Edition 3");
  const row = screen.getAllByTestId("product-row").find((r) => within(r).queryByText("Hoodie Running Edition 3"))!;
  expect(within(row).getByText("Peroleh Rp13.700")).toBeInTheDocument();
  const pick = within(row).getByRole("button", { name: /Hoodie Running Edition 3/ });
  expect(pick).toHaveTextContent("Tambah");
  expect(screen.getByRole("note")).toHaveTextContent("Pelajari lebih lanjut");
  await u.click(screen.getByRole("button", { name: "Tutup info" }));
  expect(screen.queryByRole("note")).toBeNull();
  await u.click(pick);
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan/ }));
  await u.click(screen.getByRole("button", { name: "Template desain" }));
  expect(panel("Keranjang belanja").getByRole("button", { name: /Hoodie Running Edition 3/ })).toHaveTextContent("Dipilih");
});
