import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import PerjalananKreatorPage from "@/app/(landing)/perjalanan-kreator/page";
import { setSignedIn } from "@/lib/session-client";

test("walks through the creator journey", () => {
  const { container } = render(<PerjalananKreatorPage />);
  const steps = screen.getAllByRole("listitem", { name: /^Tahap/ });
  expect(steps.map((s) => s.getAttribute("aria-label"))).toEqual([
    "Tahap 1: Daftar & masuk",
    "Tahap 2: Unggah konten",
    "Tahap 3: Penonton memesan",
    "Tahap 4: Komisi masuk",
  ]);
  // Tanpa status login yang diketahui, tidak ada tombol yang bisa dijangkau dulu.
  expect(screen.queryByRole("button", { name: "Daftar" })).toBeNull();
  expect(screen.queryByRole("link", { name: /daftar kreator|Mulai unggah konten/i })).toBeNull();
  expect(container.textContent).not.toMatch(/demo|contoh|dummy|prototype/i);
  // Navbar atas: tombol kembali ke beranda, tanpa "Tonton konten".
  expect(within(screen.getByRole("banner")).getByRole("link", { name: "Kembali ke beranda" })).toHaveAttribute("href", "/");
  expect(screen.queryByRole("link", { name: "Tonton konten" })).toBeNull();
  const nav = within(screen.getByRole("navigation", { name: "Bagian halaman" }));
  expect(nav.getByRole("link", { name: "Perjalanan" })).toHaveAttribute("href", "#perjalanan");
  expect(nav.getByRole("link", { name: "Keuntungan" })).toHaveAttribute("href", "#keuntungan");
  expect(document.getElementById("perjalanan")).toHaveTextContent("Perjalanan kreator");
  expect(document.getElementById("keuntungan")).toHaveTextContent("Kenapa jadi kreator Regarfriends");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("the floating buttons appear once the opening section is scrolled away, and hide at the closing call to action", () => {
  let report: (id: string, visible: boolean) => void = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: IntersectionObserverCallback) {
        this.cb = cb;
      }
      cb: IntersectionObserverCallback;
      observe(el: Element) {
        const prev = report;
        report = (id, visible) => {
          if (el.id !== id) return prev(id, visible);
          // Pembuka yang tidak terlihat berarti sudah tergulir ke atas.
          this.cb([{ isIntersecting: visible, target: el, boundingClientRect: { top: visible ? 0 : -500 } } as unknown as IntersectionObserverEntry], this as unknown as IntersectionObserver);
        };
      }
      disconnect() {}
    },
  );
  act(() => setSignedIn(false));
  render(<PerjalananKreatorPage />);
  const floating = () => within(document.querySelector("[data-show]") as HTMLElement).queryByRole("button", { name: "Daftar" });
  // Pembuka masih terlihat: hanya tombol di pembuka yang bisa dijangkau.
  act(() => report("pembuka", true));
  expect(floating()).toBeNull();

  act(() => report("pembuka", false));
  expect(floating()).not.toBeNull();

  // Ajakan penutup sampai di bawah layar: tombol melayang disembunyikan agar tidak menutupinya.
  act(() => report("ajakan", true));
  expect(floating()).toBeNull();
  act(() => report("ajakan", false));
  expect(floating()).not.toBeNull();

  act(() => report("pembuka", true));
  expect(floating()).toBeNull();
});

test("the closing panel has one button: Daftar when signed out, Buat konten when signed in", async () => {
  act(() => setSignedIn(false));
  render(<PerjalananKreatorPage />);
  const panel = () => within(document.getElementById("ajakan")!);
  expect(panel().getAllByRole("button").length + panel().queryAllByRole("link").length).toBe(1);
  expect(panel().queryByRole("link", { name: /Daftar kreator sekarang|Mulai unggah konten/ })).toBeNull();

  await userEvent.click(panel().getByRole("button", { name: "Daftar" }));
  const sheet = screen.getByRole("dialog", { name: "Masuk untuk membuat konten" });
  expect(within(sheet).getByRole("link", { name: "Daftar" })).toHaveAttribute("href", "https://regarmarket.id/auth/register");
  // Setelah masuk, langsung ke halaman Unggah.
  expect(sheet.querySelector('input[name="next"]')).toHaveValue("/unggah");

  act(() => setSignedIn(true));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(panel().queryByRole("button")).toBeNull();
  expect(panel().getByRole("link", { name: "Buat konten" })).toHaveAttribute("href", "/unggah");
});

test("every call to action follows the sign-in state: Daftar when signed out, Buat konten when signed in", async () => {
  act(() => setSignedIn(false));
  render(<PerjalananKreatorPage />);
  const hero = () => within(document.getElementById("pembuka")!);
  const floating = () => within(document.querySelector("[data-show]") as HTMLElement);
  const panel = () => within(document.getElementById("ajakan")!);
  const navbar = () => within(screen.getByRole("navigation", { name: "Bagian halaman" }));

  // Satu tombol di tiap tempat (tombol melayang ikut dihitung walau masih tersembunyi).
  // Navbar: Masuk; tombol lain: Daftar.
  expect(navbar().getAllByRole("button")).toHaveLength(1);
  expect(navbar().getByRole("button")).toHaveTextContent("Masuk");
  for (const area of [hero(), panel()]) {
    expect(area.getAllByRole("button")).toHaveLength(1);
    expect(area.getByRole("button")).toHaveTextContent("Daftar");
  }
  expect(floating().getAllByRole("button", { hidden: true })).toHaveLength(1);

  await userEvent.click(hero().getByRole("button", { name: "Daftar" }));
  expect(screen.getByRole("dialog", { name: "Masuk untuk membuat konten" })).toBeInTheDocument();

  act(() => setSignedIn(true));
  expect(screen.queryByRole("dialog")).toBeNull();
  for (const area of [navbar(), hero(), panel()]) {
    expect(area.queryByRole("button")).toBeNull();
    expect(area.getByRole("link", { name: "Buat konten" })).toHaveAttribute("href", "/unggah");
  }
  expect(floating().getByRole("link", { name: "Buat konten", hidden: true })).toHaveAttribute("href", "/unggah");
});
