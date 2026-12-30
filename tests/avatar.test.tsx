import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import Avatar from "@/components/ui/Avatar";

test("shows the photo when there is one, otherwise the first letter", () => {
  const { container, rerender } = render(<Avatar creator={{ displayName: "sari" }} size={40} />);
  expect(container).toHaveTextContent("S");
  expect(container.querySelector("img")).toBeNull();
  rerender(<Avatar creator={{ displayName: "sari", avatar: "/unggahan/2026/12/a.jpg" }} size={40} />);
  expect(container.querySelector("img")).toHaveAttribute("src", "/unggahan/2026/12/a.jpg");
  expect(container).toHaveTextContent("");
});
