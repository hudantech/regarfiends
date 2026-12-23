import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import TarikPenghasilan from "@/components/penarikan/TarikPenghasilan";
import { clampKomisi } from "@/lib/komisi";
import { cekPenarikan, hapusSemuaPenarikan } from "@/lib/penarikan";

beforeEach(() => hapusSemuaPenarikan());

test("income per order stays between Rp1.000 and Rp10.000, Rp5.000 by default", () => {
  expect([0, 1000, 5200, 99999, NaN].map(clampKomisi)).toEqual([1000, 1000, 5000, 10000, 5000]);
});

test("a withdrawal needs a wallet, phone, name and an amount within the balance", () => {
  const ok = { wallet: "DANA", phone: "081234567890", name: "Sari Dewi", amount: 50000 };
  expect(cekPenarikan(ok, 92000)).toEqual({});
  expect(Object.keys(cekPenarikan({ wallet: "", phone: "1", name: "", amount: 0 }, 92000))).toEqual(["wallet", "phone", "name", "amount"]);
  expect(cekPenarikan({ ...ok, amount: 92001 }, 92000).amount).toMatch(/melebihi saldo/);
  expect(cekPenarikan({ ...ok, amount: 9999 }, 92000).amount).toMatch(/minimal/);
});

test("withdrawing to an e-wallet reduces the balance and shows in the history", async () => {
  const u = userEvent.setup();
  render(<TarikPenghasilan available={92000} />);
  await u.click(screen.getByRole("button", { name: "Tarik" }));
  const sheet = within(screen.getByRole("dialog", { name: "Tarik penghasilan" }));
  expect(sheet.getByRole("link", { name: /Cairkan lewat TITEN/ })).toHaveAttribute("href", "http://localhost:3001/chat?topik=tarik-penghasilan");
  await u.click(sheet.getByRole("button", { name: /Cairkan ke e-wallet/ }));
  await u.click(sheet.getByRole("button", { name: "Ajukan penarikan" }));
  expect(sheet.getAllByRole("alert")).toHaveLength(4);
  await u.click(sheet.getByRole("radio", { name: "GoPay" }));
  await u.type(sheet.getByLabelText("Nomor HP e-wallet"), "081234567890");
  await u.type(sheet.getByLabelText("Nama pemilik akun"), "Sari Dewi");
  await u.type(sheet.getByLabelText("Jumlah penarikan"), "50000");
  expect(sheet.getByLabelText("Jumlah penarikan")).toHaveValue("Rp50.000");
  await u.click(sheet.getByRole("button", { name: "Ajukan penarikan" }));
  expect(sheet.getByRole("status")).toHaveTextContent("Penarikan Rp50.000 sedang diproses");
  await u.click(sheet.getByRole("button", { name: "Selesai" }));
  expect(screen.getByText("Rp42.000")).toBeInTheDocument();
  expect(within(screen.getByRole("list", { name: "Riwayat penarikan" })).getByText(/GoPay/)).toBeInTheDocument();
});
