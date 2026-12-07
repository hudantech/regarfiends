import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import UnggahForm from "@/components/unggah/UnggahForm";
import { getProducts } from "@/lib/data";
import type { Product } from "@/lib/types";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

let products: Product[];
beforeAll(async () => {
  products = await getProducts();
});
beforeEach(() => {
  push.mockReset();
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => vi.useRealTimers());

const pick = () => screen.getByLabelText("Pilih video atau foto");
const user = () => userEvent.setup({ applyAccept: false });

test("Posting stays disabled until a file is chosen", () => {
  render(<UnggahForm products={products} />);
  expect(screen.getByRole("button", { name: "Posting" })).toBeDisabled();
});

test("rejects files that are not video or photo", async () => {
  render(<UnggahForm products={products} />);
  await user().upload(pick(), new File(["x"], "a.pdf", { type: "application/pdf" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Hanya video atau foto");
  expect(screen.getByRole("button", { name: "Posting" })).toBeDisabled();
});

test("a video enables Posting and shows a preview", async () => {
  render(<UnggahForm products={products} />);
  await user().upload(pick(), new File(["x"], "a.mp4", { type: "video/mp4" }));
  expect(screen.getByRole("button", { name: "Posting" })).toBeEnabled();
  expect(screen.getByTestId("preview")).toBeInTheDocument();
});

test("more than 10 photos is rejected", async () => {
  render(<UnggahForm products={products} />);
  const photos = Array.from({ length: 11 }, (_, i) => new File(["x"], `f${i}.jpg`, { type: "image/jpeg" }));
  await user().upload(pick(), photos);
  expect(screen.getByRole("alert")).toHaveTextContent("Maksimal 10 foto");
});

test("products can be added to the keranjang", async () => {
  const u = user();
  render(<UnggahForm products={products} />);
  await u.click(screen.getByRole("button", { name: "Sertakan keranjang" }));
  await u.click(screen.getByRole("checkbox", { name: /Kemeja Nataru Maroon/ }));
  await u.click(screen.getByRole("button", { name: "Selesai" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByText("Kemeja Nataru Maroon")).toBeInTheDocument();
  await u.click(screen.getByRole("button", { name: "Hapus Kemeja Nataru Maroon dari keranjang" }));
  expect(screen.queryByText("Kemeja Nataru Maroon")).toBeNull();
});

test("the caption counter tracks length", async () => {
  render(<UnggahForm products={products} />);
  await user().type(screen.getByLabelText("Caption"), "halo");
  expect(screen.getByText("4/2200")).toBeInTheDocument();
});

test("Posting shows the prototype notice then returns home", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  render(<UnggahForm products={products} />);
  await u.upload(pick(), new File(["x"], "a.mp4", { type: "video/mp4" }));
  await u.click(screen.getByRole("button", { name: "Posting" }));
  expect(screen.getByRole("status")).toHaveTextContent("Prototype: konten tidak disimpan");
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalledWith("/");
});
