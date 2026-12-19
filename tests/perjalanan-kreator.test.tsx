import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import PerjalananKreatorPage from "@/app/(landing)/perjalanan-kreator/page";

test("walks through the four creator steps and ends with sign-up", () => {
  const { container } = render(<PerjalananKreatorPage />);
  const steps = screen.getAllByRole("listitem", { name: /^Tahap/ });
  expect(steps.map((s) => s.getAttribute("aria-label"))).toEqual([
    "Tahap 1: Daftar lewat TITEN AI",
    "Tahap 2: Unggah konten & sematkan keranjang",
    "Tahap 3: Penonton pesan di RegarMarket",
    "Tahap 4: Komisi masuk, pantau di TITEN AI",
  ]);
  expect(screen.getByRole("link", { name: "Mau daftar kreator" })).toHaveAttribute(
    "href",
    "http://localhost:3001/chat?topik=daftar-kreator",
  );
  expect(screen.getByRole("link", { name: "Mulai unggah konten" })).toHaveAttribute("href", "/unggah");
  expect(container.textContent).not.toMatch(/demo|contoh|dummy|prototype/i);
});
