import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import EarningsCard from "@/components/profil/EarningsCard";
import RiwayatSaldo, { formatTanggal } from "@/components/penghasilan/RiwayatSaldo";
import SaldoSummary from "@/components/penghasilan/SaldoSummary";
import { getEarningsDetail } from "@/lib/data";
import { setBalanceHidden } from "@/lib/hide-balance";

beforeEach(() => setBalanceHidden(false));

test("history has no held commissions; cancelled ones are recorded", async () => {
  const { earnings, history } = await getEarningsDetail();
  const sum = (status: string) => history.filter((e) => e.status === status).reduce((n, e) => n + e.amount, 0);
  expect(history.some((e) => (e.status as string) === "tertahan")).toBe(false);
  expect(history.filter((e) => e.status === "dibatalkan").map((e) => e.kind)).toEqual(["batal"]);
  expect(sum("dapat-ditarik")).toBe(earnings.withdrawable);
  expect(sum("ditransfer")).toBe(earnings.inTransfer);
});

test("summary shows the total and its three parts, with a withdraw button", async () => {
  const { earnings } = await getEarningsDetail();
  render(<SaldoSummary earnings={earnings} />);
  expect(screen.getByText("Rp245.000")).toBeInTheDocument();
  const parts = screen.getByRole("list");
  expect(within(parts).getByText("Tertahan").closest("li")).toHaveTextContent("Rp82.000");
  expect(within(parts).getByText("Dapat ditarik").closest("li")).toHaveTextContent("Rp118.000");
  expect(within(parts).getByText("Sedang ditransfer").closest("li")).toHaveTextContent("Rp45.000");
  expect(screen.getByRole("link", { name: "Tarik saldo" })).toHaveAttribute("target", "_blank");

  expect(within(parts).getByText("Tertahan").closest("li")).toHaveTextContent(/pembeli membatalkan/);

  await userEvent.click(screen.getByRole("button", { name: "Sembunyikan saldo" }));
  expect(screen.queryByText("Rp245.000")).toBeNull();
  expect(screen.queryByText("Rp82.000")).toBeNull();
});

test("history groups by date and filters incoming / outgoing", async () => {
  const { history } = await getEarningsDetail();
  render(<RiwayatSaldo history={history} />);
  expect(screen.getByRole("heading", { name: "28 Des 2026" })).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(history.length);
  expect(screen.getByText("Komisi Toser Dvn").closest("li")).toHaveTextContent("Masuk +Rp52.000");
  expect(screen.queryByText("Tertahan")).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "Keluar" }));
  const out = screen.getAllByRole("listitem");
  expect(out).toHaveLength(history.filter((e) => e.direction === "out").length);
  expect(screen.getByText("Komisi batal · Kemeja Nataru Hijau").closest("li")).toHaveTextContent("Dibatalkan");

  await userEvent.click(screen.getByRole("button", { name: "Masuk" }));
  expect(screen.getAllByRole("listitem").every((li) => li.textContent?.includes("Masuk +"))).toBe(true);
});

test("formatTanggal writes Indonesian short dates", () => {
  expect(formatTanggal("2026-12-05")).toBe("5 Des 2026");
});

test("the profile card's Tarik saldo button opens the balance detail page", async () => {
  const { earnings } = await getEarningsDetail();
  render(<EarningsCard earnings={earnings} />);
  expect(screen.getAllByRole("link")).toHaveLength(1);
  const tarik = screen.getByRole("link", { name: "Tarik saldo" });
  expect(tarik).toHaveAttribute("href", "/profil/penghasilan");
  expect(tarik).not.toHaveAttribute("target");
});
