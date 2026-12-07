import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, test, vi } from "vitest";
import KeranjangCard from "@/components/keranjang/KeranjangCard";
import KeranjangSheet from "@/components/keranjang/KeranjangSheet";
import { getFeed } from "@/lib/data";
import type { Product } from "@/lib/types";

let p3: Product[];
beforeAll(async () => {
  p3 = (await getFeed())[1].products;
});

describe("KeranjangCard", () => {
  test("shows the first product, price and how many more", () => {
    render(<KeranjangCard products={p3} creator="regarsport_official" onOpenSheet={() => {}} />);
    expect(screen.getByText("Kemeja Nataru Maroon")).toBeInTheDocument();
    expect(screen.getByText("Rp149.999")).toBeInTheDocument();
    expect(screen.getByText("+2 produk")).toBeInTheDocument();
  });

  test("Beli opens regarmarket in a new tab with the creator ref", () => {
    render(<KeranjangCard products={p3} creator="regarsport_official" onOpenSheet={() => {}} />);
    const beli = screen.getByRole("link", { name: /Beli Kemeja Nataru Maroon/ });
    expect(beli).toHaveAttribute("href", "https://regarmarket.id/search?q=DSBRDR324924&ref=regarsport_official");
    expect(beli).toHaveAttribute("target", "_blank");
  });

  test("tapping the card opens the sheet", async () => {
    const open = vi.fn();
    render(<KeranjangCard products={p3} creator="regarsport_official" onOpenSheet={open} />);
    await userEvent.click(screen.getByRole("button", { name: /Lihat keranjang/ }));
    expect(open).toHaveBeenCalled();
  });
});

describe("KeranjangSheet", () => {
  test("lists every product with its code and a Beli link", () => {
    render(<KeranjangSheet open products={p3} creator="regarsport_official" onClose={() => {}} />);
    expect(screen.getByRole("dialog", { name: /Keranjang/ })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /^Beli/ })).toHaveLength(3);
    expect(screen.getByText("DSSBLM324921")).toBeInTheDocument();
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
