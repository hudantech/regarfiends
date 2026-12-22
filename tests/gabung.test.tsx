import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, expect, test } from "vitest";
import ActionRail from "@/components/feed/ActionRail";
import PerjalananBubble from "@/components/feed/PerjalananBubble";
import { GuestOnly } from "@/components/feed/SignedInGate";
import { getFeed } from "@/lib/data";
import type { FeedItem } from "@/lib/types";

let item: FeedItem;
beforeAll(async () => {
  item = (await getFeed())[0];
});

test("for guests, Gabung goes straight to RegarMarket sign-up without a sheet", async () => {
  render(<ActionRail item={item} signedIn={Promise.resolve(false)} />);
  const gabung = await screen.findByRole("link", { name: "Gabung jadi kreator" });
  expect(gabung).toHaveAttribute("href", "https://regarmarket.id");
  expect(gabung).toHaveAttribute("target", "_blank");
  await userEvent.click(gabung);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("signed-in users don't see Gabung", async () => {
  const signedIn = Promise.resolve(true);
  render(<ActionRail item={item} signedIn={signedIn} />);
  await act(() => signedIn);
  expect(screen.getByRole("button", { name: "Suka" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Gabung jadi kreator" })).toBeNull();
});

test("the Peluang Kreator promo floats for guests and can be dismissed", async () => {
  render(
    <GuestOnly signedIn={Promise.resolve(false)}>
      <PerjalananBubble />
    </GuestOnly>,
  );
  expect(await screen.findByRole("link", { name: /Peluang Kreator/ })).toHaveAttribute("href", "/perjalanan-kreator");
  await userEvent.click(screen.getByRole("button", { name: "Tutup promo Peluang Kreator" }));
  expect(screen.queryByRole("link", { name: /Peluang Kreator/ })).toBeNull();
});

test("signed-in users don't see the promo", async () => {
  const signedIn = Promise.resolve(true);
  render(
    <GuestOnly signedIn={signedIn}>
      <PerjalananBubble />
    </GuestOnly>,
  );
  await act(() => signedIn);
  expect(screen.queryByTestId("perjalanan-bubble")).toBeNull();
});

test("dragging moves the promo and doesn't open the page", () => {
  render(<PerjalananBubble />);
  const bubble = screen.getByTestId("perjalanan-bubble");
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
  await screen.findByRole("link", { name: "Gabung jadi kreator" });
  await userEvent.click(screen.getByRole("button", { name: "Suka" }));
  const sheet = screen.getByRole("dialog", { name: "Masuk untuk melanjutkan" });
  expect(sheet).toHaveTextContent("Daftar lewat Regarmarket");
  expect(screen.getByRole("button", { name: "Suka" })).toBeInTheDocument();
  unmount();

  const signedIn = Promise.resolve(true);
  render(<ActionRail item={item} signedIn={signedIn} />);
  await act(() => signedIn);
  await userEvent.click(screen.getByRole("button", { name: "Suka" }));
  expect(screen.getByRole("button", { name: "Batal suka" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).toBeNull();
});
