import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import EarningsCard from "@/components/profil/EarningsCard";
import ProfilTabs from "@/components/profil/ProfilTabs";
import userEvent from "@testing-library/user-event";
import { getCurrentUser } from "@/lib/data";

test("summarises this month's commission, pending, clicks and orders", () => {
  render(<EarningsCard earnings={{ monthTotal: 245000, pending: 82000, available: 163000, clicks: 1340, orders: 17 }} />);
  expect(screen.getByRole("heading", { name: "Penghasilan" })).toBeInTheDocument();
  expect(screen.getByText("Rp245.000")).toBeInTheDocument();
  expect(screen.getByText("Rp82.000")).toBeInTheDocument();
  expect(screen.getByText("Rp163.000")).toBeInTheDocument();
  expect(screen.getByText("1,3rb")).toBeInTheDocument();
  expect(screen.getByText("17")).toBeInTheDocument();
  expect(screen.queryByText(/contoh|dummy|prototype/i)).toBeNull();
  expect(screen.getByRole("link", { name: /Lihat laporan lengkap di TITEN AI/ })).toHaveAttribute("href", "http://localhost:3001/");
});

test("profile tabs switch between own and saved content", async () => {
  const me = await getCurrentUser();
  render(<ProfilTabs posts={me.posts} saved={me.saved} />);
  expect(screen.getByRole("tab", { name: /Konten/ })).toHaveAttribute("aria-selected", "true");
  expect(screen.getAllByTestId("profile-tile")).toHaveLength(1);
  await userEvent.click(screen.getByRole("tab", { name: /Disimpan/ }));
  expect(screen.getAllByTestId("profile-tile")).toHaveLength(2);
});
