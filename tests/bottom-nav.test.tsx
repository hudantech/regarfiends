import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import BottomNav from "@/components/nav/BottomNav";

vi.mock("next/navigation", () => ({ usePathname: () => "/jelajahi" }));

test("marks the current route and links the five destinations", () => {
  render(<BottomNav />);
  expect(screen.getByRole("link", { name: "Jelajahi" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Beranda" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("link", { name: "Unggah konten" })).toHaveAttribute("href", "/unggah");
  expect(screen.getAllByRole("link")).toHaveLength(5);
});
