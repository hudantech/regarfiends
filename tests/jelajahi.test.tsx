import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, expect, test } from "vitest";
import JelajahiView from "@/components/jelajahi/JelajahiView";
import { getCreators, getFeed, getProducts } from "@/lib/data";
import type { Creator, FeedItem, Product } from "@/lib/types";

let feed: FeedItem[];
let products: Product[];
let creators: Creator[];
beforeAll(async () => {
  feed = await getFeed();
  products = await getProducts();
  creators = await getCreators();
});

test("shows all content and products by default", () => {
  render(<JelajahiView posts={feed} products={products} creators={creators} />);
  expect(screen.getAllByTestId("post-tile")).toHaveLength(3);
  expect(screen.getAllByTestId("product-tile")).toHaveLength(8);
});

test("search matches captions and product names, ignoring case", async () => {
  render(<JelajahiView posts={feed} products={products} creators={creators} />);
  await userEvent.type(screen.getByRole("searchbox"), "NATARU");
  expect(screen.getAllByTestId("post-tile")).toHaveLength(1);
  expect(screen.getAllByTestId("product-tile")).toHaveLength(3);
});

test("search matches product codes", async () => {
  render(<JelajahiView posts={feed} products={products} creators={creators} />);
  await userEvent.type(screen.getByRole("searchbox"), "dssblm166325");
  expect(screen.getAllByTestId("product-tile")).toHaveLength(1);
});

test("the Video chip keeps only video posts", async () => {
  render(<JelajahiView posts={feed} products={products} creators={creators} />);
  await userEvent.click(screen.getByRole("button", { name: "Video" }));
  expect(screen.getAllByTestId("post-tile")).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Video" })).toHaveAttribute("aria-pressed", "true");
});

test("shows an empty message when nothing matches", async () => {
  render(<JelajahiView posts={feed} products={products} creators={creators} />);
  await userEvent.type(screen.getByRole("searchbox"), "zzz");
  expect(screen.getByText("Tidak ada hasil untuk “zzz”")).toBeInTheDocument();
  expect(screen.queryAllByTestId("post-tile")).toHaveLength(0);
});

test("shows popular creators with a follow button", async () => {
  render(<JelajahiView posts={feed} products={products} creators={creators} />);
  expect(screen.getByRole("heading", { name: "Kreator populer" })).toBeInTheDocument();
  const follow = screen.getByRole("button", { name: "Ikuti @dimas.mancing" });
  await userEvent.click(follow);
  expect(screen.getByRole("button", { name: "Berhenti mengikuti @dimas.mancing" })).toBeInTheDocument();
});

test("tapping a popular hashtag searches for it", async () => {
  render(<JelajahiView posts={feed} products={products} creators={creators} />);
  await userEvent.click(screen.getByRole("button", { name: "#nataru" }));
  expect(screen.getByRole("searchbox")).toHaveValue("#nataru");
  expect(screen.getAllByTestId("post-tile")).toHaveLength(1);
});
