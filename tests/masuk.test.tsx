import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import MasukOptions from "@/components/akun/MasukOptions";
import { parseKontak, parsePhone } from "@/lib/kontak";

const { masuk } = vi.hoisted(() => ({ masuk: vi.fn(async () => {}) }));
vi.mock("@/lib/session-actions", () => ({ masuk }));
beforeEach(() => {
  masuk.mockReset().mockResolvedValue(undefined);
});

test("contacts are recognised as a phone number or an email", () => {
  expect(parsePhone("+62 812-3456-7890")).toBe("081234567890");
  expect(parsePhone("021555")).toBeNull();
  expect(parseKontak(" Sari@Mail.com ")).toEqual({ kind: "email", value: "sari@mail.com" });
  expect(parseKontak("081234567890")).toEqual({ kind: "hp", value: "081234567890" });
  expect(parseKontak("sari")).toBeNull();
});

test.each(["Google", "Facebook", "Instagram", "TikTok"])("%s signs in with one tap", async (label) => {
  const onDone = vi.fn();
  render(<MasukOptions onDone={onDone} />);
  await userEvent.click(screen.getByRole("button", { name: `Lanjut dengan ${label}` }));
  expect(masuk).toHaveBeenCalledWith(label.toLowerCase(), undefined);
  expect(onDone).toHaveBeenCalled();
});

test("phone or email signs in after the OTP, carrying the referrer", async () => {
  render(<MasukOptions referrer="dimas.mancing" />);
  const u = userEvent.setup();
  await u.type(screen.getByLabelText("Nomor HP atau email"), "salah");
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Isi nomor HP");
  await u.clear(screen.getByLabelText("Nomor HP atau email"));
  await u.type(screen.getByLabelText("Nomor HP atau email"), "sari@mail.com");
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  await u.type(screen.getByLabelText("Kode OTP"), "123");
  await u.click(screen.getByRole("button", { name: "Verifikasi dan masuk" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Masukkan 6 angka");
  expect(masuk).not.toHaveBeenCalled();
  await u.type(screen.getByLabelText("Kode OTP"), "456");
  await u.click(screen.getByRole("button", { name: "Verifikasi dan masuk" }));
  expect(masuk).toHaveBeenCalledWith("email", "dimas.mancing");
});

test("a failed sign-in says so and keeps the form open", async () => {
  masuk.mockRejectedValue(new Error("offline"));
  const onDone = vi.fn();
  render(<MasukOptions onDone={onDone} />);
  await userEvent.click(screen.getByRole("button", { name: "Lanjut dengan Google" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Belum berhasil masuk");
  expect(onDone).not.toHaveBeenCalled();
});
