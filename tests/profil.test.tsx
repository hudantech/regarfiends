import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import EarningsCard from "@/components/profil/EarningsCard";

test("summarises this month's commission, pending, clicks and orders", () => {
  render(<EarningsCard earnings={{ monthTotal: 245000, pending: 82000, clicks: 1340, orders: 17 }} />);
  expect(screen.getByRole("heading", { name: "Penghasilan" })).toBeInTheDocument();
  expect(screen.getByText("Rp245.000")).toBeInTheDocument();
  expect(screen.getByText("Rp82.000")).toBeInTheDocument();
  expect(screen.getByText("1,3rb")).toBeInTheDocument();
  expect(screen.getByText("17")).toBeInTheDocument();
  expect(screen.getByText("Data contoh")).toBeInTheDocument();
});
