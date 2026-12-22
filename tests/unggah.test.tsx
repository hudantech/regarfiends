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

async function pickHoodie(u: ReturnType<typeof user>) {
  await u.type(screen.getByLabelText("Cari produk"), "Hoodie Running");
  await u.click(screen.getByRole("button", { name: /Hoodie Running Edition 3/ }));
  await u.click(screen.getByRole("button", { name: /Lanjut pilih segmen/ }));
}

async function chooseLariHoodie(u: ReturnType<typeof user>) {
  await pickHoodie(u);
  await u.click(within(screen.getByRole("list", { name: "Segmen" })).getByRole("button", { name: /Lari/ }));
  await u.click(screen.getByRole("button", { name: /Lanjut upload konten/ }));
}

test("the header is a three-step timeline starting at Pilih produk", () => {
  render(ui());
  expect(screen.getByText("Satu cerita. Satu produk. Banyak inspirasi.")).toBeInTheDocument();
  const steps = within(screen.getByRole("list", { name: "Langkah unggah" }));
  expect(steps.getByText("Pilih produk")).toBeInTheDocument();
  expect(steps.getByText("Pilih segmen")).toBeInTheDocument();
  expect(steps.getByText("Upload konten")).toBeInTheDocument();
  expect(screen.getByText("Pilih produk").closest("li")).toHaveAttribute("aria-current", "step");
});

test("testimoni card, plain content and ready stock are gone", async () => {
  const u = user();
  render(ui());
  expect(screen.queryByText(/Testimoni pengguna/)).toBeNull();
  expect(screen.queryByText(/tanpa keranjang/)).toBeNull();
  expect(screen.queryByText(/Ready Stok/)).toBeNull();
  await u.type(screen.getByLabelText("Cari produk"), "Jersey Teal");
  expect(screen.getByText(/Produk tidak ditemukan/)).toBeInTheDocument();
});

test("a product is required before choosing a segment", async () => {
  const u = user();
  render(ui());
  await u.click(screen.getByRole("button", { name: /Lanjut pilih segmen/ }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih satu produk terlebih dahulu.");
});

test("search and category chips narrow the grid; long lists load more on demand", async () => {
  const u = user();
  render(ui());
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

test("step 2 offers only the product's segments, then publishing saves it with the keranjang", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  render(ui());
  await pickHoodie(u);
  const segs = within(screen.getByRole("list", { name: "Segmen" })).getAllByRole("button");
  expect(segs).toHaveLength(1);
  await u.click(screen.getByRole("button", { name: /Lanjut upload konten/ }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih segmen untuk kontenmu.");
  await u.click(segs[0]);
  await u.click(screen.getByRole("button", { name: /Lanjut upload konten/ }));
  expect(screen.getByText("Hoodie Running Edition 3")).toBeInTheDocument();
  expect(screen.queryByText(/Terbitkan dengan Keranjang/)).toBeNull();
  await u.click(screen.getByRole("button", { name: "Terbitkan konten" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Isi judul konten terlebih dahulu.");
  await u.type(screen.getByLabelText(/Judul cerita/), "Lari pagi bareng tim");
  await u.click(screen.getByRole("button", { name: "Terbitkan konten" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih foto atau video terlebih dahulu.");
  await u.upload(screen.getByLabelText("Pilih foto atau video"), video());
  await u.click(screen.getByRole("button", { name: "Terbitkan konten" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Konten terbit dengan Keranjang RegarMarket.");
  const [saved] = getMyPosts();
  expect(saved).toMatchObject({ status: "published", productCode: "DSSBLM184866", segmentId: "olahraga--lari", withBasket: true });
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalledWith(`/#${saved.id}`);
});

test("media must be a photo or video under 100 MB", async () => {
  const u = user();
  render(ui());
  await chooseLariHoodie(u);
  await u.upload(screen.getByLabelText("Pilih foto atau video"), new File(["x"], "a.pdf", { type: "application/pdf" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih foto/video di bawah 100 MB.");
  const big = new File(["x"], "b.mp4", { type: "video/mp4" });
  Object.defineProperty(big, "size", { value: 101 * 1024 * 1024 });
  await u.upload(screen.getByLabelText("Pilih foto atau video"), big);
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih foto/video di bawah 100 MB.");
});

test("the barcode icon reads a packing code and jumps to segment choice", async () => {
  const u = user();
  render(ui());
  await u.click(screen.getByRole("button", { name: "Pindai barcode packing" }));
  const sheet = within(screen.getByRole("dialog", { name: "Pindai barcode packing" }));
  await u.type(sheet.getByLabelText("Kode barcode produk/packing"), "XYZ");
  await u.click(sheet.getByRole("button", { name: "Baca kode" }));
  expect(sheet.getByRole("alert")).toHaveTextContent("Kode tidak dikenali.");
  await u.clear(sheet.getByLabelText("Kode barcode produk/packing"));
  await u.type(sheet.getByLabelText("Kode barcode produk/packing"), "RGR-PO-261001");
  await u.click(sheet.getByRole("button", { name: "Baca kode" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByText("Pilih segmen").closest("li")).toHaveAttribute("aria-current", "step");
  expect(screen.getByText(/PO-261001/)).toBeInTheDocument();
  expect(within(screen.getByRole("list", { name: "Segmen" })).getByRole("button", { name: /Lari/ })).toHaveAttribute("aria-pressed", "true");
  await u.click(screen.getByRole("button", { name: /Lanjut upload konten/ }));
  expect(screen.getByRole("button", { name: "Terbitkan konten" })).toBeInTheDocument();
});

test("a barcode in the link opens segment choice already read", () => {
  render(ui({ barcode: "RGR-PO-261001" }));
  expect(screen.getByText(/PO-261001/)).toBeInTheDocument();
  expect(screen.getByText("Pilih segmen").closest("li")).toHaveAttribute("aria-current", "step");
});

test("saving a draft keeps it out of coverage and goes to Profil", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  render(ui());
  await chooseLariHoodie(u);
  await u.type(screen.getByLabelText(/Judul cerita/), "Belum selesai");
  await u.click(screen.getByRole("button", { name: "Simpan draft" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Draft tersimpan; belum dihitung sebagai kategori tercakup.");
  expect(getMyPosts()[0]).toMatchObject({ status: "draft", title: "Belum selesai", withBasket: true });
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalledWith("/profil");
});

test("a draft resumes at the upload step with its story filled", async () => {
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
  expect(screen.getByLabelText(/Judul cerita/)).toHaveValue("Draft lari");
  expect(screen.getByText("Hoodie Running Edition 3")).toBeInTheDocument();
});

test("nothing on the page reads like a mock-up", async () => {
  const u = user();
  const { container } = render(ui());
  expect(container.textContent).not.toMatch(/demo|contoh|simulasi|prototype|dummy/i);
  await chooseLariHoodie(u);
  expect(container.textContent).not.toMatch(/demo|contoh|simulasi|prototype|dummy/i);
});

test("product step is a shopping-cart list: commission estimate, Tambah → Dipilih, dismissible info", async () => {
  const u = user();
  render(ui());
  expect(screen.getByRole("heading", { name: "Keranjang belanja" })).toBeInTheDocument();
  await u.type(screen.getByLabelText("Cari produk"), "Hoodie Running Edition 3");
  const row = screen.getAllByTestId("product-row").find((r) => within(r).queryByText("Hoodie Running Edition 3"))!;
  expect(within(row).getByText("Peroleh Rp13.700")).toBeInTheDocument();
  const pick = within(row).getByRole("button", { name: /Hoodie Running Edition 3/ });
  expect(pick).toHaveTextContent("Tambah");
  await u.click(pick);
  expect(pick).toHaveAttribute("aria-pressed", "true");
  expect(pick).toHaveTextContent("Dipilih");

  expect(screen.getByRole("note")).toHaveTextContent("Pelajari lebih lanjut");
  await u.click(screen.getByRole("button", { name: "Tutup info" }));
  expect(screen.queryByRole("note")).toBeNull();
});
