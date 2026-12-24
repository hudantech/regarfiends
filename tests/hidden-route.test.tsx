// Next 16 (cacheComponents) menyembunyikan route lama di <Activity mode="hidden">
// alih-alih meng-unmount-nya. Komponen harus aman saat disembunyikan lalu ditampilkan lagi.
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import VideoMedia from "@/components/feed/VideoMedia";
import UnggahFlow from "@/components/unggah/UnggahFlow";
import { getCatalog } from "@/lib/data";
import type { Catalog } from "@/lib/unggah/rules";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

let catalog: Catalog;
beforeAll(async () => {
  catalog = await getCatalog();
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

/** produk: kembali dari RegarMarket dengan ?produk= (Hoodie Running Edition 3). */
const flow = (mode: "visible" | "hidden", produk: string | null = "DSSBLM184866") => (
  <Activity mode={mode}>
    <UnggahFlow catalog={catalog} ownPosts={[]} produk={produk} />
  </Activity>
);

async function toUpload(u: ReturnType<typeof userEvent.setup>) {
  await u.selectOptions(screen.getByLabelText(/Komisi per pesanan/), "5000");
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
  await u.upload(screen.getByLabelText("Pilih foto atau video"), new File(["x"], "a.mp4", { type: "video/mp4" }));
  await u.click(screen.getByRole("button", { name: "Lanjut" }));
}

test("hiding Unggah keeps the chosen preview alive", async () => {
  const { rerender } = render(flow("visible"));
  await toUpload(userEvent.setup({ applyAccept: false }));
  rerender(flow("hidden"));
  rerender(flow("visible"));
  expect(URL.revokeObjectURL).not.toHaveBeenCalled();
  expect(screen.getByTestId("preview")).toBeInTheDocument();
});

test("after publishing, coming back to Unggah starts again at linking a product", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const u = userEvent.setup({ applyAccept: false, advanceTimers: vi.advanceTimersByTime });
  const { rerender } = render(flow("visible"));
  await toUpload(u);
  await u.type(screen.getByLabelText("Caption"), "Strike");
  await u.click(screen.getByRole("button", { name: "Unggah" }));
  await screen.findByRole("status");
  act(() => vi.advanceTimersByTime(1500));
  expect(push).toHaveBeenCalled();
  // Unggah dibuka lagi tanpa ?produk=.
  rerender(flow("hidden", null));
  rerender(flow("visible", null));
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByRole("heading", { name: "Tautkan produk" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Tambahkan tautan/ })).toBeInTheDocument();
  expect(screen.queryByTestId("preview")).toBeNull();
  vi.useRealTimers();
});
