// Next 16 (cacheComponents) menyembunyikan route lama di <Activity mode="hidden">
// alih-alih meng-unmount-nya. Komponen harus aman saat disembunyikan lalu ditampilkan lagi.
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import VideoMedia from "@/components/feed/VideoMedia";
import UnggahForm from "@/components/unggah/UnggahForm";
import { getProducts } from "@/lib/data";
import type { Product } from "@/lib/types";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

let products: Product[];
beforeAll(async () => {
  products = await getProducts();
});
let pause: ReturnType<typeof vi.fn>;
beforeEach(() => {
  pause = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause as never);
  let n = 0;
  URL.createObjectURL = vi.fn(() => `blob:${++n}`);
  URL.revokeObjectURL = vi.fn();
  push.mockReset();
});

test("the active video pauses when its route is hidden", () => {
  const ui = (mode: "visible" | "hidden") => (
    <Activity mode={mode}>
      <VideoMedia src="/v.mp4" isActive muted onToggleMute={() => {}} />
    </Activity>
  );
  const { rerender } = render(ui("visible"));
  pause.mockClear();
  rerender(ui("hidden"));
  expect(pause).toHaveBeenCalled();
});

test("hiding Unggah keeps the chosen preview alive", async () => {
  const ui = (mode: "visible" | "hidden") => (
    <Activity mode={mode}>
      <UnggahForm products={products} />
    </Activity>
  );
  const { rerender } = render(ui("visible"));
  await userEvent.setup({ applyAccept: false }).upload(
    screen.getByLabelText("Pilih video atau foto"),
    new File(["x"], "a.mp4", { type: "video/mp4" }),
  );
  rerender(ui("hidden"));
  rerender(ui("visible"));
  expect(URL.revokeObjectURL).not.toHaveBeenCalled();
});

test("after Posting, coming back to Unggah shows a fresh form", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  const ui = (mode: "visible" | "hidden") => (
    <Activity mode={mode}>
      <UnggahForm products={products} />
    </Activity>
  );
  const { rerender } = render(ui("visible"));
  await u.upload(screen.getByLabelText("Pilih video atau foto"), new File(["x"], "a.mp4", { type: "video/mp4" }));
  await u.click(screen.getByRole("button", { name: "Posting" }));
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalledWith("/");
  rerender(ui("hidden"));
  rerender(ui("visible"));
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByRole("button", { name: "Posting" })).toBeDisabled();
  vi.useRealTimers();
});
