import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "lucide-react";
import { beforeAll, expect, test, vi } from "vitest";
import ActionRail from "@/components/feed/ActionRail";
import FloatingBadge from "@/components/feed/FloatingBadge";
import { GuestOnly } from "@/components/feed/SignedInGate";
import { getFeed } from "@/lib/data";
import type { FeedItem } from "@/lib/types";

const { masuk } = vi.hoisted(() => ({ masuk: vi.fn(async () => {}) }));
vi.mock("@/lib/session-actions", () => ({ masuk }));

const Badge = () => <FloatingBadge href="/perjalanan-kreator" label="Peluang Kreator" Icon={Route} />;

let item: FeedItem;
beforeAll(async () => {
  item = (await getFeed())[0];
});

test("for guests, Gabung signs up right in Regarfriends", async () => {
  render(<ActionRail item={item} signedIn={Promise.resolve(false)} />);
  await userEvent.click(await screen.findByRole("button", { name: "Gabung jadi kreator" }));
  expect(screen.getByRole("dialog", { name: "Gabung Regarfriends" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Lanjut dengan Google" }));
  expect(masuk).toHaveBeenCalledWith("google", undefined);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("signed-in users don't see Gabung", async () => {
  const signedIn = Promise.resolve(true);
  render(<ActionRail item={item} signedIn={signedIn} />);
  await act(() => signedIn);
  expect(screen.getByRole("button", { name: "Suka" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Gabung jadi kreator" })).toBeNull();
});

test("the Peluang Kreator promo floats for guests and can be dismissed", async () => {
  render(
    <GuestOnly signedIn={Promise.resolve(false)}>
      <Badge />
    </GuestOnly>,
  );
  expect(await screen.findByRole("link", { name: /Peluang Kreator/ })).toHaveAttribute("href", "/perjalanan-kreator");
  await userEvent.click(screen.getByRole("button", { name: "Tutup Peluang Kreator" }));
  expect(screen.queryByRole("link", { name: /Peluang Kreator/ })).toBeNull();
});

test("signed-in users don't see the promo", async () => {
  const signedIn = Promise.resolve(true);
  render(
    <GuestOnly signedIn={signedIn}>
      <Badge />
    </GuestOnly>,
  );
  await act(() => signedIn);
  expect(screen.queryByTestId("floating-badge")).toBeNull();
});

test("dragging moves the promo and doesn't open the page", () => {
  render(<Badge />);
  const bubble = screen.getByTestId("floating-badge");
  fireEvent.pointerDown(bubble, { pointerId: 1, clientX: 100, clientY: 100 });
  fireEvent.pointerMove(bubble, { pointerId: 1, clientX: 60, clientY: 160 });
  expect(bubble.style.left).not.toBe("");
  expect(bubble.style.top).not.toBe("40%");
  fireEvent.pointerUp(bubble, { pointerId: 1 });
  const link = screen.getByRole("link", { name: /Peluang Kreator/ });
  const click = new MouseEvent("click", { bubbles: true, cancelable: true });
  link.dispatchEvent(click);
  expect(click.defaultPrevented).toBe(true);
});

test("guests are asked to sign in before liking; signed-in users like right away", async () => {
  const { unmount } = render(<ActionRail item={item} signedIn={Promise.resolve(false)} />);
  await screen.findByRole("button", { name: "Gabung jadi kreator" });
  await userEvent.click(screen.getByRole("button", { name: "Suka" }));
  const sheet = screen.getByRole("dialog", { name: "Masuk untuk melanjutkan" });
  expect(sheet).toHaveTextContent("Akunmu dibuat otomatis");
  expect(screen.getByRole("button", { name: "Suka" })).toBeInTheDocument();
  unmount();

  const signedIn = Promise.resolve(true);
  render(<ActionRail item={item} signedIn={signedIn} />);
  await act(() => signedIn);
  await userEvent.click(screen.getByRole("button", { name: "Suka" }));
  expect(screen.getByRole("button", { name: "Batal suka" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).toBeNull();
});
