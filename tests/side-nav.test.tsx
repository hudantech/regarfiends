import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import SideNav from "@/components/nav/SideNav";

vi.mock("next/navigation", () => ({ usePathname: () => "/profil" }));

test("the tablet/desktop sidebar carries the same destinations plus the creator invite", () => {
  render(<SideNav />);
  const nav = screen.getByRole("navigation", { name: "Menu utama" });
  expect(nav).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Profil" })).toHaveAttribute("aria-current", "page");
  for (const [name, href] of [
    ["Beranda", "/"],
    ["Jelajahi", "/jelajahi"],
    ["Unggah konten", "/unggah"],
    ["Notif", "/notif"],
  ]) {
    expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
  }
  expect(screen.getByRole("link", { name: /Perjalanan kreator/ })).toHaveAttribute("href", "/perjalanan-kreator");
});
