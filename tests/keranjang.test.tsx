import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, test, vi } from "vitest";
import KeranjangCard from "@/components/keranjang/KeranjangCard";
import KeranjangSheet from "@/components/keranjang/KeranjangSheet";
import { getProducts } from "@/lib/data";
import type { Product } from "@/lib/types";

// Tiga kemeja Nataru dari katalog: dipakai untuk menguji keranjang berisi beberapa produk.
let p3: Product[];
beforeAll(async () => {
  p3 = (await getProducts()).filter((p) => p.name.startsWith("Kemeja Nataru"));
});

describe("KeranjangCard", () => {
  test("shows the first design, its starting price, and no +N produk label", () => {
    render(<KeranjangCard products={p3} creator="regarsport_official" onOpenSheet={() => {}} />);
    expect(screen.getByText("Kemeja Nataru Maroon")).toBeInTheDocument();
    expect(screen.getByText("Rp149.999")).toBeInTheDocument();
    expect(screen.getByText("Start")).toBeInTheDocument();
    expect(screen.queryByText(/\+\d+ produk/)).toBeNull();
    // Jumlah produk tetap terbaca pembaca layar.
    expect(screen.getByRole("button", { name: "Lihat keranjang, 3 produk" })).toBeInTheDocument();
  });

  test("Pesan opens the RegarMarket design template in a new tab with the creator ref", () => {
    render(<KeranjangCard products={p3} creator="regarsport_official" onOpenSheet={() => {}} />);
    const pesan = screen.getByRole("link", { name: /Pesan Kemeja Nataru Maroon/ });
    expect(pesan).toHaveAttribute("href", "https://regarmarket.id/desain/DSBRDR324924?ref=regarsport_official");
    expect(pesan).toHaveAttribute("target", "_blank");
  });

  test("tapping the card opens the sheet", async () => {
    const open = vi.fn();
    render(<KeranjangCard products={p3} creator="regarsport_official" onOpenSheet={open} />);
    await userEvent.click(screen.getByRole("button", { name: /Lihat keranjang/ }));
    expect(open).toHaveBeenCalled();
  });
});

describe("KeranjangSheet", () => {
  test("one product shows its key specifications with Detail spesifikasi and Pesan", () => {
    render(<KeranjangSheet open products={[p3[0]]} creator="regarsport_official" onClose={() => {}} />);
    expect(screen.getByRole("dialog", { name: /Kemeja Nataru Maroon/ })).toBeInTheDocument();
    expect(screen.getByText("Pengguna")).toBeInTheDocument();
    expect(screen.getByText("Model Kerah")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Detail spesifikasi/ })).toHaveAttribute(
      "href",
      "http://localhost:3001/regarmarket/produk/DSBRDR324924",
    );
    expect(screen.getByRole("link", { name: /Pesan Kemeja Nataru Maroon/ })).toHaveAttribute(
      "href",
      "https://regarmarket.id/desain/DSBRDR324924?ref=regarsport_official",
    );
  });

  test("several products are listed first, then one opens to its specifications", async () => {
    render(<KeranjangSheet open products={p3} creator="regarsport_official" onClose={() => {}} />);
    expect(screen.getByRole("dialog", { name: /Keranjang \(3\)/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Detail spesifikasi/ })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /Kemeja Nataru Hijau/ }));
    expect(screen.getByRole("link", { name: /Detail spesifikasi/ })).toHaveAttribute(
      "href",
      "http://localhost:3001/regarmarket/produk/DSSBLM324921",
    );
    await userEvent.click(screen.getByRole("button", { name: "Kembali ke daftar produk" }));
    expect(screen.queryByRole("link", { name: /Detail spesifikasi/ })).toBeNull();
  });

  test("Escape closes the sheet", async () => {
    const close = vi.fn();
    render(<KeranjangSheet open products={p3} creator="regarsport_official" onClose={close} />);
    await userEvent.keyboard("{Escape}");
    expect(close).toHaveBeenCalled();
  });

  test("renders nothing when closed", () => {
    render(<KeranjangSheet open={false} products={p3} creator="regarsport_official" onClose={() => {}} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

test("the keranjang is a bottom sheet on touch screens and a modal with a close button on desktop", async () => {
  const onClose = vi.fn();
  render(<KeranjangSheet open products={p3} creator="regarsport_official" onClose={onClose} />);
  const dialog = screen.getByRole("dialog", { name: /Keranjang/ });
  expect(dialog).toHaveClass("rounded-t-2xl", "desktop:rounded-2xl");
  expect(screen.getByTestId("sheet-handle").querySelector("span")).toHaveClass("desktop:hidden");
  await userEvent.click(screen.getByRole("button", { name: "Tutup Keranjang (3)" }));
  expect(onClose).toHaveBeenCalled();
});
