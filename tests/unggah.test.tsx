import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import StepProduk from "@/components/unggah/StepProduk";
import UnggahFlow from "@/components/unggah/UnggahFlow";
import { getCatalog } from "@/lib/data";
import { coverKey } from "@/lib/my-posts/cover";
import { getMedia } from "@/lib/my-posts/media";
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

/** Halaman 2: pilih media saja. */
async function chooseMedia(u: ReturnType<typeof user>, files: File | File[] = video()) {
  await u.upload(screen.getByLabelText("Pilih foto atau video"), files);
}

/** Halaman 2 → 3: pilih media lalu Lanjut ke caption. */
async function pickMedia(u: ReturnType<typeof user>) {
  await chooseMedia(u);
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
}

const HOODIE = "DSSBLM184866";
/** Kembali dari RegarMarket dengan ?produk=: Hoodie Running Edition 3 sudah tertaut di halaman 1. */
const linked = (props: Partial<Parameters<typeof UnggahFlow>[0]> = {}) => ui({ produk: HOODIE, ...props });
/** Daftar produk di aplikasi (tidak lagi dibuka dari popup), dites tersendiri. */
const list = (props: Partial<Parameters<typeof StepProduk>[0]> = {}) => (
  <StepProduk catalog={catalog} productCode="" onPick={vi.fn()} onReadCode={() => false} {...props} />
);

/** Halaman 1 (produk sudah tertaut) → 2: pilih komisi Rp5.000, lalu Lanjut ke pilih media. */
async function toMedia(u: ReturnType<typeof user>) {
  await u.selectOptions(screen.getByLabelText(/Komisi per pesanan/), "5000");
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
}

test("upload starts by linking a product, then media, then the caption", async () => {
  const u = user();
  render(linked());
  expect(screen.getByRole("heading", { name: "Tautkan produk" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Ganti tautan produk/ })).toHaveTextContent("Hoodie Running Edition 3");
  expect(screen.queryByText("Pilih foto atau video")).toBeNull();
  await toMedia(u);
  expect(screen.getByText("Pilih foto atau video")).toBeInTheDocument();
  await pickMedia(u);
  expect(screen.getByTestId("preview")).toBeInTheDocument();
  expect(screen.getByLabelText("Caption")).toBeInTheDocument();
  expect(screen.queryByLabelText("Judul cerita")).toBeNull();
});

test("page 1 marks Tambahkan tautan as required, has no Segmen step, and Lanjut waits for a product", () => {
  render(ui());
  const link = screen.getByRole("button", { name: /Tambahkan tautan/ });
  expect(link).toHaveTextContent("Wajib");
  expect(screen.queryByRole("button", { name: /Segmen/ })).toBeNull();
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();
});

test("testimoni card, plain content and ready stock are gone", async () => {
  const u = user();
  render(ui());
  expect(screen.queryByText(/Testimoni pengguna/)).toBeNull();
  expect(screen.queryByText(/tanpa keranjang/)).toBeNull();
  render(list());
  expect(screen.queryByText(/Ready Stok/)).toBeNull();
  await u.type(screen.getByLabelText("Cari produk"), "Jersey Teal");
  expect(screen.getByText(/Produk tidak ditemukan/)).toBeInTheDocument();
});

test("search and category chips narrow the list; long lists load more on demand", async () => {
  const u = user();
  render(list());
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

test("a product chosen on RegarMarket (?produk=) is linked on page 1 with its segment, and publishing saves the keranjang", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  render(linked());
  expect(screen.getByRole("button", { name: /Ganti tautan produk/ })).toHaveTextContent("Hoodie Running Edition 3");
  await toMedia(u);
  await pickMedia(u);
  expect(screen.getByRole("button", { name: /Ubah produk/ })).toHaveTextContent("Hoodie Running Edition 3");
  expect(screen.getByText(/Tagar otomatis/)).toHaveTextContent("#Lari");
  await u.click(screen.getByRole("button", { name: "Unggah" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Tulis caption terlebih dahulu.");
  await u.type(screen.getByLabelText("Caption"), "Seru!");
  await u.click(screen.getByRole("button", { name: "Unggah" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Konten terbit.");
  const [saved] = getMyPosts();
  expect(saved).toMatchObject({ title: "", caption: "Seru!", status: "published", productCode: HOODIE, segmentId: "olahraga--lari", withBasket: true, commission: 5000 });
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalledWith(`/#${saved.id}`);
});

test("page 1 asks for a commission of Rp1.000–Rp10.000 per order once a product is linked", async () => {
  const u = user();
  // Belum ada produk: belum ada pilihan komisi.
  const empty = render(ui());
  expect(screen.queryByLabelText(/Komisi per pesanan/)).toBeNull();
  empty.unmount();
  render(linked());
  const select = screen.getByLabelText(/Komisi per pesanan/);
  const options = within(select).getAllByRole("option");
  expect(options.map((o) => o.textContent)).toEqual([
    "Pilih",
    "Rp1.000",
    "Rp2.000",
    "Rp3.000",
    "Rp4.000",
    "Rp5.000",
    "Rp6.000",
    "Rp7.000",
    "Rp8.000",
    "Rp9.000",
    "Rp10.000",
  ]);
  expect(select).toHaveValue("");
  const total = screen.getByRole("group", { name: "Total harga" });
  expect(total).toHaveTextContent("Pilih komisi untuk melihat totalnya");
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();
  await u.selectOptions(select, "7000");
  // Total harga = harga produk (Rp136.999) + komisi konten.
  expect(screen.getByRole("button", { name: /Ganti tautan produk/ })).toHaveTextContent(/Harga produk Start Rp136\.999/);
  expect(total).toHaveTextContent(/Dibayar pembeli lewat kontenmu\s*Start\s*Rp143\.999/);
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeEnabled();
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  await pickMedia(u);
  expect(screen.getByRole("button", { name: /Ubah produk/ })).toHaveTextContent("Komisi Rp7.000");
  expect(screen.getByRole("button", { name: /Ubah produk/ })).toHaveTextContent(/Total Start\s*Rp143\.999/);
});

test("an unknown ?produk= code is not linked and says so", () => {
  render(ui({ produk: "BUKAN-PRODUK" }));
  expect(screen.getByRole("button", { name: /Tambahkan tautan produk/ })).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent("Produk BUKAN-PRODUK tidak bisa ditautkan. Pilih produk lain di RegarMarket.");
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();
});

test("?produk= ignores letter case", () => {
  render(ui({ produk: " dssblm184866 " }));
  expect(screen.getByRole("button", { name: /Ganti tautan produk/ })).toHaveTextContent("Hoodie Running Edition 3");
  expect(screen.queryByRole("alert")).toBeNull();
});

test("media must be a photo or video under 100 MB", async () => {
  const u = user();
  render(linked());
  await toMedia(u);
  await u.upload(screen.getByLabelText("Pilih foto atau video"), new File(["x"], "a.pdf", { type: "application/pdf" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih foto/video di bawah 100 MB.");
  await chooseMedia(u);
  const big = new File(["x"], "b.mp4", { type: "video/mp4" });
  Object.defineProperty(big, "size", { value: 101 * 1024 * 1024 });
  await u.upload(screen.getByLabelText("Ganti media"), big);
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih foto/video di bawah 100 MB.");
});

test("the product list's barcode icon reads a packing code", async () => {
  const u = user();
  const onReadCode = vi.fn((code: string) => code === "RGR-PO-261001");
  render(list({ onReadCode }));
  await u.click(screen.getByRole("button", { name: "Pindai barcode packing" }));
  const sheet = within(screen.getByRole("dialog", { name: "Pindai barcode packing" }));
  await u.type(sheet.getByLabelText("Kode barcode produk/packing"), "XYZ");
  await u.click(sheet.getByRole("button", { name: "Baca kode" }));
  expect(sheet.getByRole("alert")).toHaveTextContent("Kode tidak dikenali.");
  await u.clear(sheet.getByLabelText("Kode barcode produk/packing"));
  await u.type(sheet.getByLabelText("Kode barcode produk/packing"), "RGR-PO-261001");
  await u.click(sheet.getByRole("button", { name: "Baca kode" }));
  expect(onReadCode).toHaveBeenLastCalledWith("RGR-PO-261001");
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("a barcode in the link opens page 1 with the product and order already filled", () => {
  render(ui({ barcode: "RGR-PO-261001" }));
  expect(screen.getByRole("heading", { name: "Tautkan produk" })).toBeInTheDocument();
  expect(screen.getByText(/PO-261001/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Ganti tautan produk/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();
});

test("saving a draft keeps it out of coverage and goes to Profil", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  render(linked());
  await toMedia(u);
  await pickMedia(u);
  await u.type(screen.getByLabelText("Caption"), "Belum selesai");
  await u.click(screen.getByRole("button", { name: "Draf" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Draft tersimpan; belum dihitung sebagai kategori tercakup.");
  expect(getMyPosts()[0]).toMatchObject({ status: "draft", caption: "Belum selesai", withBasket: true });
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
  expect(screen.getByLabelText("Caption")).toHaveValue("cerita");
  expect(screen.getByRole("button", { name: /Ubah produk/ })).toHaveTextContent("Hoodie Running Edition 3");
  expect(screen.getByText(/Tagar otomatis/)).toHaveTextContent("#Lari");
});

test("nothing on the page reads like a mock-up", async () => {
  const u = user();
  const { container } = render(linked());
  expect(container.textContent).not.toMatch(/demo|contoh|simulasi|prototype|dummy/i);
  await toMedia(u);
  await pickMedia(u);
  expect(container.textContent).not.toMatch(/demo|contoh|simulasi|prototype|dummy/i);
});

test("product step is a shopping-cart list: commission estimate, Tambah → Dipilih, dismissible info", async () => {
  const u = user();
  const onPick = vi.fn();
  const { rerender } = render(list({ onPick }));
  await u.type(screen.getByLabelText("Cari produk"), "Hoodie Running Edition 3");
  const row = () => screen.getAllByTestId("product-row").find((r) => within(r).queryByText("Hoodie Running Edition 3"))!;
  expect(within(row()).getByText("Peroleh Rp13.700")).toBeInTheDocument();
  const pick = within(row()).getByRole("button", { name: /Hoodie Running Edition 3/ });
  expect(pick).toHaveTextContent("Tambah");
  expect(screen.getByRole("note")).toHaveTextContent("Pelajari lebih lanjut");
  await u.click(screen.getByRole("button", { name: "Tutup info" }));
  expect(screen.queryByRole("note")).toBeNull();
  await u.click(pick);
  expect(onPick).toHaveBeenCalledWith(HOODIE);
  rerender(list({ onPick, productCode: HOODIE }));
  expect(within(row()).getByRole("button", { name: /Hoodie Running Edition 3/ })).toHaveTextContent("Dipilih");
});

test("the caption page puts media beside the caption, with a Tagar chip like TikTok", async () => {
  const u = user();
  render(linked());
  await toMedia(u);
  await pickMedia(u);
  expect(screen.getByTestId("preview")).toBeInTheDocument();
  await u.type(screen.getByLabelText("Caption"), "Lari pagi");
  await u.click(screen.getByRole("button", { name: "Tagar" }));
  expect(screen.getByLabelText("Caption")).toHaveValue("Lari pagi #");
  expect(screen.queryByRole("button", { name: "Sebut" })).toBeNull();
  expect(screen.getByRole("button", { name: "Draf" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Unggah" })).toBeInTheDocument();
});

test("three pages: link a product, choose media, write the caption; Kembali steps back one page", async () => {
  const u = user();
  render(linked());
  expect(screen.getByRole("heading", { name: "Tautkan produk" })).toBeInTheDocument();
  await toMedia(u);

  expect(screen.getByRole("heading", { name: "Unggah konten" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();
  const photos = Array.from({ length: 3 }, (_, i) => new File(["x"], `f${i}.jpg`, { type: "image/jpeg" }));
  await chooseMedia(u, photos);
  // Masih di halaman 2: pratinjau dan pilihan foto, belum ada isian caption.
  expect(screen.getByTestId("preview")).toBeInTheDocument();
  expect(within(screen.getByRole("list", { name: "Foto terpilih" })).getAllByRole("button", { name: /Lihat foto/ })).toHaveLength(3);
  expect(screen.queryByLabelText("Caption")).toBeNull();

  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  expect(screen.getByRole("heading", { name: "Caption" })).toBeInTheDocument();
  await u.type(screen.getByLabelText("Caption"), "Jersey baru");

  await u.click(screen.getByRole("button", { name: "Kembali" }));
  expect(screen.getByRole("heading", { name: "Unggah konten" })).toBeInTheDocument();
  expect(screen.getByTestId("preview")).toBeInTheDocument();
  await u.click(screen.getByRole("button", { name: "Kembali" }));
  expect(screen.getByRole("heading", { name: "Tautkan produk" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Ganti tautan produk/ })).toHaveTextContent("Hoodie Running Edition 3");

  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  expect(screen.getByLabelText("Caption")).toHaveValue("Jersey baru");

  // Ubah produk dari halaman caption: kembali ke halaman 1.
  await u.click(screen.getByRole("button", { name: /Ubah produk/ }));
  expect(screen.getByRole("heading", { name: "Tautkan produk" })).toBeInTheDocument();
});

test("after choosing photos the user can still add or remove them, up to five", async () => {
  const u = user();
  render(linked());
  const jpg = (n: number, from = 0) => Array.from({ length: n }, (_, i) => new File(["x"], `f${from + i}.jpg`, { type: "image/jpeg" }));
  const strip = () => within(screen.getByRole("list", { name: "Foto terpilih" }));
  await toMedia(u);

  await chooseMedia(u, jpg(2));
  expect(strip().getAllByRole("button", { name: /Lihat foto/ })).toHaveLength(2);

  await u.upload(screen.getByLabelText("Tambah foto"), jpg(2, 2));
  expect(strip().getAllByRole("button", { name: /Lihat foto/ })).toHaveLength(4);

  // Lewat batas: pilihan lama tetap, muncul pesan.
  await u.upload(screen.getByLabelText("Tambah foto"), jpg(2, 4));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih hingga 5 foto.");
  expect(strip().getAllByRole("button", { name: /Lihat foto/ })).toHaveLength(4);

  await u.upload(screen.getByLabelText("Tambah foto"), jpg(1, 6));
  expect(strip().getAllByRole("button", { name: /Lihat foto/ })).toHaveLength(5);
  expect(screen.queryByLabelText("Tambah foto")).toBeNull();

  await u.click(strip().getByRole("button", { name: "Hapus foto 2" }));
  expect(strip().getAllByRole("button", { name: /Lihat foto/ })).toHaveLength(4);
  expect(screen.getByLabelText("Tambah foto")).toBeInTheDocument();

  for (let i = 0; i < 4; i++) await u.click(strip().getByRole("button", { name: "Hapus foto 1" }));
  expect(screen.queryByTestId("preview")).toBeNull();
  expect(screen.getByText("Pilih foto atau video")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();
});

test("a new selection always starts on the first photo", async () => {
  const u = user();
  render(linked());
  const jpg = (n: number, from = 0) => Array.from({ length: n }, (_, i) => new File(["x"], `f${from + i}.jpg`, { type: "image/jpeg" }));
  const strip = () => within(screen.getByRole("list", { name: "Foto terpilih" }));
  await toMedia(u);

  await chooseMedia(u, jpg(3));
  expect(strip().getByRole("button", { name: "Lihat foto 1" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByAltText("Pratinjau foto 1")).toBeInTheDocument();

  await u.click(strip().getByRole("button", { name: "Lihat foto 3" }));
  expect(screen.getByAltText("Pratinjau foto 3")).toBeInTheDocument();

  // Ganti media: kembali ke foto pertama, bukan posisi lama.
  await u.upload(screen.getByLabelText("Ganti media"), jpg(4, 3));
  expect(strip().getByRole("button", { name: "Lihat foto 1" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByAltText("Pratinjau foto 1")).toBeInTheDocument();

  // Hapus semua lalu pilih lagi: juga mulai dari foto pertama.
  await u.click(strip().getByRole("button", { name: "Lihat foto 2" }));
  for (let i = 0; i < 4; i++) await u.click(strip().getByRole("button", { name: "Hapus foto 1" }));
  await chooseMedia(u, jpg(3, 7));
  expect(strip().getByRole("button", { name: "Lihat foto 1" })).toHaveAttribute("aria-pressed", "true");
});

test("Edit sampul for photos: pick one of the photos (no upload), move it in Penuh, and save it with the post", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  let n = 0;
  URL.createObjectURL = vi.fn(() => `blob:${++n}`);
  render(linked());
  const jpg = (n: number) => Array.from({ length: n }, (_, i) => new File(["x"], `f${i}.jpg`, { type: "image/jpeg" }));
  await toMedia(u);
  await chooseMedia(u, jpg(3));
  await u.click(screen.getByRole("button", { name: "Lanjut" }));

  // Bawaan: foto pertama.
  expect(screen.getByAltText("Sampul")).toHaveAttribute("src", "blob:1");
  await u.click(screen.getByRole("button", { name: "Edit sampul" }));
  const sheet = panel("Edit sampul");
  expect(sheet.getByRole("button", { name: "Sampul foto 1" })).toHaveAttribute("aria-pressed", "true");

  // Pilih foto 3, geser potongan dengan panah, lalu batal: tidak berubah.
  await u.click(sheet.getByRole("button", { name: "Sampul foto 3" }));
  expect(sheet.getByAltText("Pratinjau sampul")).toHaveAttribute("src", "blob:3");
  await u.click(panel("Edit sampul").getByRole("button", { name: "Kembali" }));
  expect(screen.getByAltText("Sampul")).toHaveAttribute("src", "blob:1");

  // Pilih foto 3, Penuh, geser ke kiri 2×, Simpan.
  await u.click(screen.getByRole("button", { name: "Edit sampul" }));
  await u.click(panel("Edit sampul").getByRole("button", { name: "Sampul foto 3" }));
  await u.click(panel("Edit sampul").getByRole("button", { name: "Penuh" }));
  panel("Edit sampul").getByTestId("cover-frame").focus();
  await u.keyboard("{ArrowLeft}{ArrowLeft}");
  await u.click(panel("Edit sampul").getByRole("button", { name: "Simpan" }));
  expect(screen.queryByRole("dialog", { name: "Edit sampul" })).toBeNull();
  expect(screen.getByAltText("Sampul")).toHaveAttribute("src", "blob:3");
  expect(screen.getByAltText("Sampul")).toHaveStyle({ objectPosition: "40% 50%" });

  // Konten foto: tidak ada unggah sampul sendiri.
  await u.click(screen.getByRole("button", { name: "Edit sampul" }));
  expect(panel("Edit sampul").queryByLabelText("Unggah sampul")).toBeNull();
  await u.click(panel("Edit sampul").getByRole("button", { name: "Kembali" }));

  await u.type(screen.getByLabelText("Caption"), "Jersey baru");
  await u.click(screen.getByRole("button", { name: "Unggah" }));
  await screen.findByRole("status");
  const [saved] = getMyPosts();
  expect(saved.cover).toEqual({ kind: "media", index: 2, time: 0, x: 40, y: 50, fit: false });
  expect(await getMedia(coverKey(saved.id))).toHaveLength(0);
});

test("Edit sampul for a video: upload an own image as the cover and save it with the post", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  let n = 0;
  URL.createObjectURL = vi.fn(() => `blob:${++n}`);
  render(linked());
  await toMedia(u);
  await chooseMedia(u, video());
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  await u.click(screen.getByRole("button", { name: "Edit sampul" }));
  await u.upload(panel("Edit sampul").getByLabelText("Unggah sampul"), new File(["x"], "sampul.png", { type: "image/png" }));
  expect(panel("Edit sampul").getByRole("button", { name: "Gambar sendiri" })).toHaveAttribute("aria-pressed", "true");
  await u.click(panel("Edit sampul").getByRole("button", { name: "Simpan" }));
  expect(screen.getByAltText("Sampul")).toHaveAttribute("src", "blob:2");

  await u.type(screen.getByLabelText("Caption"), "Video baru");
  await u.click(screen.getByRole("button", { name: "Unggah" }));
  await screen.findByRole("status");
  const [saved] = getMyPosts();
  expect(saved.cover).toMatchObject({ kind: "custom", x: 50, y: 50 });
  expect(await getMedia(coverKey(saved.id))).toHaveLength(1);
});

test("switching from a video with an own cover to photos drops the own cover", async () => {
  const u = user();
  let n = 0;
  URL.createObjectURL = vi.fn(() => `blob:${++n}`);
  render(linked());
  await toMedia(u);
  await chooseMedia(u, video());
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  await u.click(screen.getByRole("button", { name: "Edit sampul" }));
  await u.upload(panel("Edit sampul").getByLabelText("Unggah sampul"), new File(["x"], "sampul.png", { type: "image/png" }));
  await u.click(panel("Edit sampul").getByRole("button", { name: "Simpan" }));
  await u.click(screen.getByRole("button", { name: "Kembali" }));
  await u.upload(screen.getByLabelText("Ganti media"), [new File(["x"], "a.jpg", { type: "image/jpeg" })]);
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  expect(screen.getByAltText("Sampul")).toHaveAttribute("src", "blob:3");
});

test("removing the cover photo falls back to the first photo; removing an earlier one keeps it", async () => {
  const u = user();
  let n = 0;
  URL.createObjectURL = vi.fn(() => `blob:${++n}`);
  render(linked());
  const jpg = (n: number) => Array.from({ length: n }, (_, i) => new File(["x"], `f${i}.jpg`, { type: "image/jpeg" }));
  await toMedia(u);
  await chooseMedia(u, jpg(3));
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  await u.click(screen.getByRole("button", { name: "Edit sampul" }));
  await u.click(panel("Edit sampul").getByRole("button", { name: "Sampul foto 3" }));
  await u.click(panel("Edit sampul").getByRole("button", { name: "Simpan" }));

  await u.click(screen.getByRole("button", { name: "Kembali" }));
  const strip = () => within(screen.getByRole("list", { name: "Foto terpilih" }));
  await u.click(strip().getByRole("button", { name: "Hapus foto 1" }));
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  expect(screen.getByAltText("Sampul")).toHaveAttribute("src", "blob:3");

  await u.click(screen.getByRole("button", { name: "Kembali" }));
  await u.click(strip().getByRole("button", { name: "Hapus foto 2" }));
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  expect(screen.getByAltText("Sampul")).toHaveAttribute("src", "blob:2");
});

test("the product link card shows the linked product with commission, and × unlinks it", async () => {
  const u = user();
  render(linked());
  const card = screen.getByRole("button", { name: /Ganti tautan produk/ });
  expect(card).toHaveTextContent("Hoodie Running Edition 3");
  expect(card).toHaveTextContent(/Start\s*Rp136\.999/);
  expect(card).toHaveAccessibleName("Ganti tautan produk, Hoodie Running Edition 3");

  // × melepas tautan: kembali ke slot kosong yang mengajak dengan komisi; pilihan komisi ikut hilang.
  await u.click(screen.getByRole("button", { name: "Lepas tautan produk" }));
  expect(screen.queryByLabelText(/Komisi per pesanan/)).toBeNull();
  expect(screen.getByRole("button", { name: /Tambahkan tautan produk/ })).toHaveTextContent("Dapat komisi tiap pesanan");
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();
});

test("Tulis testimoni on page 1: read the packing code, then go to the RegarMarket review page", async () => {
  const u = user();
  render(ui());
  await u.click(screen.getByRole("button", { name: /Tulis testimoni/ }));
  const sheet = within(screen.getByRole("dialog", { name: "Tulis testimoni" }));
  await u.type(sheet.getByLabelText("Kode barcode produk/packing"), "XYZ");
  await u.click(sheet.getByRole("button", { name: "Baca kode" }));
  expect(sheet.getByRole("alert")).toHaveTextContent("Kode tidak dikenali.");
  expect(push).not.toHaveBeenCalled();

  await u.clear(sheet.getByLabelText("Kode barcode produk/packing"));
  await u.type(sheet.getByLabelText("Kode barcode produk/packing"), "rgr-po-261001");
  await u.click(sheet.getByRole("button", { name: "Baca kode" }));
  expect(push).toHaveBeenCalledWith("https://regarmarket.id/pesanan/PO-261001/ulasan?produk=DSCSTM410101");
});

test("Tulis testimoni is offered only on page 1", async () => {
  const u = user();
  render(linked());
  expect(screen.getByRole("button", { name: /Tulis testimoni/ })).toBeInTheDocument();
  await toMedia(u);
  expect(screen.queryByRole("button", { name: /Tulis testimoni/ })).toBeNull();
});

test("Tulis testimoni scans with the camera: unknown codes are flagged, a packing code redirects", async () => {
  const stop = vi.fn();
  const track = { stop, getCapabilities: () => ({}) };
  const stream = { getTracks: () => [track], getVideoTracks: () => [track] };
  const reads = ["BUKAN-KODE", "RGR-PO-261001"];
  class FakeDetector {
    static getSupportedFormats = async () => ["code_128", "qr_code"];
    detect = async () => {
      const raw = reads.shift();
      return raw ? [{ rawValue: raw }] : [];
    };
  }
  vi.stubGlobal("BarcodeDetector", FakeDetector);
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn(async () => stream) } });
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const readyState = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "readyState")!;
  Object.defineProperty(HTMLMediaElement.prototype, "readyState", { configurable: true, get: () => 4 });
  try {
    const u = user();
    render(ui());
    await u.click(screen.getByRole("button", { name: /Tulis testimoni/ }));
    const scanner = within(screen.getByRole("dialog", { name: "Tulis testimoni" }));
    expect(await scanner.findByText("Kode BUKAN-KODE tidak dikenali")).toBeInTheDocument();
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith("https://regarmarket.id/pesanan/PO-261001/ulasan?produk=DSCSTM410101"));
    expect(scanner.getByRole("status")).toHaveTextContent("Kode terbaca");
    expect(stop).toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, "mediaDevices");
    Object.defineProperty(HTMLMediaElement.prototype, "readyState", readyState);
    play.mockRestore();
  }
});

test("without a camera, Tulis testimoni falls back to typing the code", async () => {
  const u = user();
  render(ui());
  await u.click(screen.getByRole("button", { name: /Tulis testimoni/ }));
  const scanner = within(screen.getByRole("dialog", { name: "Tulis testimoni" }));
  expect(await scanner.findByText(/Kamera tidak bisa dipakai/)).toBeInTheDocument();
  expect(scanner.getByLabelText("Kode barcode produk/packing")).toBeInTheDocument();
  await u.click(scanner.getByRole("button", { name: "Tutup" }));
  expect(screen.queryByRole("dialog", { name: "Tulis testimoni" })).toBeNull();
});

test("Tambahkan tautan produk opens RegarMarket in a new tab: favorites or all products", async () => {
  const u = user();
  render(ui({ favoriteCodes: [HOODIE, "DSSBLM281588"] }));
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan produk/ }));
  const popup = within(screen.getByRole("dialog", { name: "Tambahkan tautan produk" }));
  const favorit = popup.getByRole("link", { name: /Produk favorit saya/ });
  expect(favorit).toHaveTextContent("2 produk yang kamu simpan di RegarMarket");
  expect(favorit).toHaveAttribute("href", "https://regarmarket.id/menu/favorit?dari=regarfriends");
  expect(favorit).toHaveAttribute("target", "_blank");
  const semua = popup.getByRole("link", { name: /Semua produk RegarMarket/ });
  expect(semua).toHaveAttribute("href", "https://regarmarket.id/search?dari=regarfriends");
  expect(semua).toHaveAttribute("target", "_blank");
});

test("prototype: Isi produk otomatis links the next favorite without going to RegarMarket", async () => {
  const u = user();
  render(ui({ favoriteCodes: [HOODIE, "DSSBLM281588"] }));
  const fill = async () => {
    await u.click(screen.getByRole("button", { name: /Tambahkan tautan produk|Ganti tautan produk/ }));
    await u.click(within(screen.getByRole("dialog", { name: "Tambahkan tautan produk" })).getByRole("button", { name: /Isi produk otomatis/ }));
  };
  await fill();
  expect(screen.queryByRole("dialog")).toBeNull();
  const first = screen.getByRole("button", { name: /Ganti tautan produk/ }).getAttribute("aria-label");
  // Ditekan lagi: berganti ke favorit berikutnya.
  await fill();
  expect(screen.getByRole("button", { name: /Ganti tautan produk/ }).getAttribute("aria-label")).not.toBe(first);
  await u.selectOptions(screen.getByLabelText(/Komisi per pesanan/), "3000");
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeEnabled();
});

test("with no RegarMarket favorites, the popup says so", async () => {
  const u = user();
  render(ui({ favoriteCodes: [] }));
  await u.click(screen.getByRole("button", { name: /Tambahkan tautan produk/ }));
  expect(screen.getByRole("link", { name: /Produk favorit saya/ })).toHaveTextContent("Belum ada produk favorit di RegarMarket");
});

test("media page bottom bar: Lanjut alone until media is chosen, then Ganti media beside it", async () => {
  const u = user();
  render(linked());
  await toMedia(u);
  expect(screen.queryByLabelText("Ganti media")).toBeNull();
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();
  await chooseMedia(u);
  expect(screen.getByLabelText("Ganti media")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Lanjut" })).toBeEnabled();
});

test("an image cover fits whole inside 3:4 by default (Pas); Penuh fills the frame and can be moved", async () => {
  const u = user();
  let n = 0;
  URL.createObjectURL = vi.fn(() => `blob:${++n}`);
  render(linked());
  await toMedia(u);
  await chooseMedia(u, [new File(["x"], "a.jpg", { type: "image/jpeg" })]);
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  expect(screen.getByAltText("Sampul")).toHaveClass("object-contain");

  await u.click(screen.getByRole("button", { name: "Edit sampul" }));
  const sheet = panel("Edit sampul");
  expect(sheet.getByRole("button", { name: "Pas" })).toHaveAttribute("aria-pressed", "true");
  expect(sheet.getByAltText("Pratinjau sampul")).toHaveClass("object-contain");
  expect(sheet.queryByText("Geser untuk atur posisi")).toBeNull();

  await u.click(sheet.getByRole("button", { name: "Penuh" }));
  expect(sheet.getByAltText("Pratinjau sampul")).toHaveClass("object-cover");
  expect(sheet.getByText("Geser untuk atur posisi")).toBeInTheDocument();
  await u.click(sheet.getByRole("button", { name: "Simpan" }));
  expect(screen.getByAltText("Sampul")).toHaveClass("object-cover");
});
