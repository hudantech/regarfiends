import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import { setBalanceHidden } from "@/lib/hide-balance";
import EarningsCard from "@/components/profil/EarningsCard";
import ProfilTabs from "@/components/profil/ProfilTabs";
import userEvent from "@testing-library/user-event";
import { getCurrentUser } from "@/lib/data";

beforeEach(() => setBalanceHidden(false));


test("shows total earnings and a Tarik saldo link to the detail page, without the balance breakdown", () => {
  render(<EarningsCard earnings={{ monthTotal: 245000, pending: 82000, withdrawable: 118000, inTransfer: 45000 }} />);
  expect(screen.getByRole("heading", { name: "Penghasilan" })).toBeInTheDocument();
  expect(screen.getByText("Rp245.000")).toBeInTheDocument();
  expect(screen.queryByText(/Tertahan|Dapat ditarik|Sedang ditransfer|Komisi bulan ini/)).toBeNull();
  expect(screen.queryByText(/contoh|dummy|prototype/i)).toBeNull();
  expect(screen.getByRole("link", { name: "Tarik saldo" })).toHaveAttribute("href", "/profil/penghasilan");
});

test("profile tabs switch between own and liked content", async () => {
  const me = await getCurrentUser();
  render(<ProfilTabs posts={me.posts} liked={me.liked} />);
  expect(screen.getByRole("tab", { name: /Konten/ })).toHaveAttribute("aria-selected", "true");
  expect(screen.getAllByTestId("profile-tile")).toHaveLength(1);
  await userEvent.click(screen.getByRole("tab", { name: /Disukai/ }));
  expect(screen.getAllByTestId("profile-tile")).toHaveLength(2);
});


test("the balance is hidden by default; showing it is remembered until hidden again", async () => {
  setBalanceHidden(true);
  const earnings = { monthTotal: 245000, pending: 82000, withdrawable: 118000, inTransfer: 45000 };
  const { unmount } = render(<EarningsCard earnings={earnings} />);
  expect(screen.queryByText("Rp245.000")).toBeNull();
  expect(screen.getByText("Saldo disembunyikan")).toBeInTheDocument();
  expect(localStorage.getItem("rf_tampilkan_saldo")).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "Tampilkan saldo" }));
  expect(screen.getByText("Rp245.000")).toBeInTheDocument();
  expect(localStorage.getItem("rf_tampilkan_saldo")).toBe("1");
  unmount();

  render(<EarningsCard earnings={earnings} />);
  expect(screen.getByText("Rp245.000")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Sembunyikan saldo" }));
  expect(screen.queryByText("Rp245.000")).toBeNull();
  expect(localStorage.getItem("rf_tampilkan_saldo")).toBeNull();
});
