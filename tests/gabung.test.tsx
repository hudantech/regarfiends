import { act } from "react";
import { render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, expect, test } from "vitest";
import ActionRail from "@/components/feed/ActionRail";
import { getFeed } from "@/lib/data";
import { setSignedIn } from "@/lib/session-client";
import type { FeedItem } from "@/lib/types";

let item: FeedItem;
beforeAll(async () => {
  item = (await getFeed())[0];
});
beforeEach(() => {
  setSignedIn(false);
});

test("Gabung goes straight to RegarMarket sign-up, without a popup", () => {
  render(<ActionRail item={item} />);
  const gabung = screen.getByRole("link", { name: "Gabung" });
  expect(gabung).toHaveAttribute("href", "https://regarmarket.id/auth/register");
  expect(gabung).toHaveAttribute("target", "_blank");
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("Gabung shows only when signed out, and disappears after signing in", () => {
  render(<ActionRail item={item} />);
  expect(screen.getByRole("link", { name: "Gabung" })).toBeInTheDocument();
  act(() => setSignedIn(true));
  expect(screen.queryByRole("link", { name: "Gabung" })).toBeNull();
  expect(screen.queryByText("Gabung")).toBeNull();
  act(() => setSignedIn(false));
  expect(screen.getByRole("link", { name: "Gabung" })).toBeInTheDocument();
});
