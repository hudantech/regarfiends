import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import PerjalananKreatorPage from "@/app/(landing)/perjalanan-kreator/page";

test("Peluang Kreator landing follows the revised copy: apresiasi, four steps, ask TITEN, start uploading", () => {
  const { container } = render(<PerjalananKreatorPage />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Cerita kamu,\s*apresiasi kamu\./);
  const steps = screen.getAllByRole("listitem", { name: /^Tahap/ });
  expect(steps.map((s) => s.getAttribute("aria-label"))).toEqual([
    "Tahap 1: Mulai dari akunmu",
    "Tahap 2: Unggah ceritamu",
    "Tahap 3: Dapatkan pesanan",
    "Tahap 4: Komisi cair",
  ]);
  expect(screen.getByRole("heading", { name: "Kenapa Regarfriends" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Tanya lebih lanjut dengan TITEN" })).toHaveAttribute(
    "href",
    "http://localhost:3001/chat?topik=peluang-kreator",
  );
  expect(screen.getByRole("link", { name: /Mulai unggah konten/ })).toHaveAttribute("href", "/unggah");
  expect(screen.queryByText(/Mau daftar kreator|Daftar kreator sekarang/)).toBeNull();
  expect(container.textContent).not.toMatch(/demo|contoh|dummy|prototype/i);
});
