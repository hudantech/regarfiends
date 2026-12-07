import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, expect, test } from "vitest";
import ActionRail from "@/components/feed/ActionRail";
import { getFeed } from "@/lib/data";
import type { FeedItem } from "@/lib/types";

let item: FeedItem;
beforeAll(async () => {
  item = (await getFeed())[0];
});

test("Gabung opens the three main actions with their destinations", async () => {
  render(<ActionRail item={item} />);
  await userEvent.click(screen.getByRole("button", { name: "Gabung" }));
  const sheet = screen.getByRole("dialog", { name: "Gabung Regarfriends" });
  const daftar = within(sheet).getByRole("link", { name: /Mau daftar kreator/ });
  expect(daftar).toHaveAttribute("href", "http://localhost:3001/chat?topik=daftar-kreator");
  expect(daftar).toHaveAttribute("target", "_blank");
  expect(within(sheet).getByRole("link", { name: /Jelajahi Regarfriends/ })).toHaveAttribute("href", "/");
  expect(within(sheet).getByRole("link", { name: /Perjalanan kreator/ })).toHaveAttribute("href", "/perjalanan-kreator");
});

test("Jelajahi closes the sheet", async () => {
  render(<ActionRail item={item} />);
  await userEvent.click(screen.getByRole("button", { name: "Gabung" }));
  await userEvent.click(screen.getByRole("link", { name: /Jelajahi Regarfriends/ }));
  expect(screen.queryByRole("dialog")).toBeNull();
});
