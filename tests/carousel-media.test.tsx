import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import CarouselMedia from "@/components/feed/CarouselMedia";

test("shows every photo with a counter and one dot per photo", () => {
  render(<CarouselMedia images={["/a.jpg", "/b.jpg", "/c.jpg"]} alt="Nataru" />);
  expect(screen.getByText("1/3")).toBeInTheDocument();
  expect(screen.getAllByTestId("carousel-dot")).toHaveLength(3);
  expect(screen.getAllByRole("img", { name: /Nataru/ })).toHaveLength(3);
});
