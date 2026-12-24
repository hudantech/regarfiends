import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import BottomNav from "@/components/nav/BottomNav";
import { setSignedIn } from "@/lib/session-client";

const nav = vi.hoisted(() => ({ pathname: "/jelajahi" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));

const badge = <span data-testid="notif-badge">3</span>;

beforeEach(() => {
  nav.pathname = "/jelajahi";
  setSignedIn(false);
});

test("marks the current route and links the five destinations", () => {
  render(<BottomNav />);
  expect(screen.getByRole("link", { name: "Jelajahi" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Beranda" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("link", { name: "Unggah konten" })).toHaveAttribute("href", "/unggah");
  expect(screen.getAllByRole("link")).toHaveLength(5);
});

test("shows the unread badge on Notif", () => {
  render(<BottomNav notifBadge={badge} />);
  expect(screen.getByRole("link", { name: /Notif/ })).toContainElement(screen.getByTestId("notif-badge"));
});

test("hides the unread badge while Notif is open", () => {
  nav.pathname = "/notif";
  render(<BottomNav notifBadge={badge} />);
  expect(screen.getByRole("link", { name: "Notif" })).toHaveAttribute("aria-current", "page");
  expect(screen.queryByTestId("notif-badge")).toBeNull();
});

test("signed out: the + button asks to sign in, like the reel actions", async () => {
  render(<BottomNav />);
  await userEvent.click(screen.getByRole("link", { name: "Unggah konten" }));
  const sheet = screen.getByRole("dialog", { name: "Masuk untuk membuat konten" });
  expect(within(sheet).getByRole("button", { name: "Masuk" })).toHaveAttribute("type", "submit");
  // Setelah masuk lewat tombol +, pengguna lanjut ke halaman Unggah.
  expect(sheet.querySelector('input[name="next"]')).toHaveValue("/unggah");
  expect(within(sheet).getByRole("link", { name: "Daftar" })).toBeInTheDocument();
});

test("is hidden on the full-screen Unggah page", () => {
  nav.pathname = "/unggah";
  const { container } = render(<BottomNav />);
  expect(container).toBeEmptyDOMElement();
});
