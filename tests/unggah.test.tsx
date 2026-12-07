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

async function chooseLariHoodie(u: ReturnType<typeof user>) {
  await u.selectOptions(screen.getByLabelText("Segmen"), "olahraga--lari");
  await u.selectOptions(screen.getByLabelText("Kategori produk"), "jaket-olahraga");
  await u.selectOptions(screen.getByLabelText("Produk rujukan"), "DSSBLM184866");
  await u.click(screen.getByRole("button", { name: /Lanjut buat konten/ }));
}

test("step 1 offers both routes and six least-covered segment ideas", () => {
  render(ui());
  expect(screen.getByText("Satu cerita. Satu produk. Banyak inspirasi.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Buat konten produk/ })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: /Testimoni pengguna/ })).toBeInTheDocument();
  expect(within(screen.getByRole("list", { name: "Ide untuk konten berikutnya" })).getAllByRole("listitem")).toHaveLength(6);
  expect(screen.getByText("0/38")).toBeInTheDocument();
});

test("picking an idea fills the segment and its first uncovered category", async () => {
  const u = user();
  render(ui());
  const first = within(screen.getByRole("list", { name: "Ide untuk konten berikutnya" })).getAllByRole("button")[0];
  await u.click(first);
  const segment = screen.getByLabelText("Segmen") as HTMLSelectElement;
  expect(segment.value).not.toBe("");
  expect((screen.getByLabelText("Kategori produk") as HTMLSelectElement).value).not.toBe("");
});

test("continuing needs one product; plain content needs a segment", async () => {
  const u = user();
  render(ui());
  await u.click(screen.getByRole("button", { name: /Lanjut buat konten/ }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih satu produk rujukan terlebih dahulu.");
  await u.click(screen.getByRole("button", { name: "Buat konten biasa tanpa keranjang" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih segmen untuk mengelompokkan konten biasa.");
});

test("only products matching segment, category and kind are offered", async () => {
  const u = user();
  render(ui());
  await u.selectOptions(screen.getByLabelText("Segmen"), "olahraga--lari");
  await u.selectOptions(screen.getByLabelText("Kategori produk"), "jaket-olahraga");
  const names = within(screen.getByLabelText("Produk rujukan")).getAllByRole("option").map((o) => o.textContent);
  expect(names.join()).toContain("Hoodie Running Edition 3");
  expect(names.join()).not.toContain("Jersey Mancing Phoenix");
});

test("publishing a product post saves it with the keranjang and returns to Beranda", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  render(ui());
  await chooseLariHoodie(u);
  expect(screen.getByText("Hoodie Running Edition 3")).toBeInTheDocument();
  await u.click(screen.getByRole("button", { name: "Terbitkan konten" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Isi judul konten terlebih dahulu.");
  await u.type(screen.getByLabelText(/Judul cerita/), "Lari pagi bareng tim");
  await u.click(screen.getByRole("button", { name: "Terbitkan konten" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Pilih foto atau video terlebih dahulu.");
  await u.upload(screen.getByLabelText("Pilih foto atau video"), video());
  await u.click(screen.getByRole("button", { name: "Terbitkan konten" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Konten terbit dengan Keranjang RegarMarket.");
  const [saved] = getMyPosts();
  expect(saved).toMatchObject({ status: "published", productCode: "DSSBLM184866", withBasket: true, title: "Lari pagi bareng tim" });
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalledWith(`/#${saved.id}`);
});

test("plain content publishes without a keranjang", async () => {
  const u = user();
  render(ui());
  await u.selectOptions(screen.getByLabelText("Segmen"), "hobi--memancing");
  await u.click(screen.getByRole("button", { name: "Buat konten biasa tanpa keranjang" }));
  expect(screen.getByText("Konten biasa tanpa Keranjang RegarMarket")).toBeInTheDocument();
  expect(screen.getByText(/Konten bisa terbit tanpa keranjang/)).toBeInTheDocument();
  await u.type(screen.getByLabelText(/Judul cerita/), "Strike pagi ini");
  await u.upload(screen.getByLabelText("Pilih foto atau video"), new File(["x"], "a.jpg", { type: "image/jpeg" }));
  await u.click(screen.getByRole("button", { name: "Terbitkan konten" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Konten terbit; rujukan kategori tersimpan untuk sematan berikutnya.");
  expect(getMyPosts()[0]).toMatchObject({ productCode: null, withBasket: false, media: { kind: "carousel", count: 1 } });
});

test("ready stok needs the SKU confirmed before publishing with the keranjang", async () => {
  const u = user();
  render(ui());
  await u.click(screen.getByRole("button", { name: /Ready Stok/ }));
  await u.selectOptions(screen.getByLabelText("Segmen"), "olahraga--bersepeda");
  await u.selectOptions(screen.getByLabelText("Kategori produk"), "jersey");
  await u.selectOptions(screen.getByLabelText("Produk rujukan"), "DSRDYS420201");
  await u.click(screen.getByRole("button", { name: /Lanjut buat konten/ }));
  await u.type(screen.getByLabelText(/Judul cerita/), "Jersey baru");
  await u.upload(screen.getByLabelText("Pilih foto atau video"), video());
  await u.click(screen.getByRole("button", { name: "Terbitkan konten" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Konfirmasi bahwa SKU pada konten sama dengan produk sematan.");
  await u.click(screen.getByRole("checkbox", { name: "Produk pada konten ini sesuai SKU RS-JERSEY-TEAL-L." }));
  await u.click(screen.getByRole("button", { name: "Terbitkan konten" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Konten terbit dengan Keranjang RegarMarket.");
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

test("the testimoni route reads a packing barcode and locks the reference", async () => {
  const u = user();
  render(ui());
  await u.click(screen.getByRole("button", { name: /Testimoni pengguna/ }));
  await u.type(screen.getByPlaceholderText("Kode barcode produk/packing"), "XYZ");
  await u.click(screen.getByRole("button", { name: "Baca kode" }));
  expect(screen.getByText("Kode tidak dikenali. Rujukan produk dan PO belum bisa divalidasi.")).toBeInTheDocument();
  await u.clear(screen.getByPlaceholderText("Kode barcode produk/packing"));
  await u.type(screen.getByPlaceholderText("Kode barcode produk/packing"), "RGR-PO-261002");
  await u.click(screen.getByRole("button", { name: "Baca kode" }));
  expect(screen.getByText("Rujukan terbaca: PO-261002 · Jersey")).toBeInTheDocument();
  expect(screen.getByLabelText("Segmen")).toBeDisabled();
  expect((screen.getByLabelText("Produk rujukan") as HTMLSelectElement).value).toBe("DSRDYS420201");
  await u.click(screen.getByRole("button", { name: /Lanjut buat konten/ }));
  expect(screen.getByText(/PO-261002/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Terbitkan testimoni" })).toBeInTheDocument();
});

test("a barcode in the link opens the testimoni route already read", () => {
  render(ui({ barcode: "RGR-PO-261001" }));
  expect(screen.getByText("Rujukan terbaca: PO-261001 · Jersey")).toBeInTheDocument();
});

test("saving a draft keeps it out of coverage and goes to Profil", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  render(ui());
  await chooseLariHoodie(u);
  await u.type(screen.getByLabelText(/Judul cerita/), "Belum selesai");
  await u.click(screen.getByRole("button", { name: "Simpan draft" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Draft tersimpan; belum dihitung sebagai kategori tercakup.");
  expect(getMyPosts()[0]).toMatchObject({ status: "draft", title: "Belum selesai" });
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalledWith("/profil");
});

test("a draft resumes at step 2 with its story filled", async () => {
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
