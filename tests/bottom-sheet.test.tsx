import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import BottomSheet from "@/components/ui/BottomSheet";

test("swiping the handle down closes the sheet", () => {
  const close = vi.fn();
  render(<BottomSheet open onClose={close} title="Keranjang">isi</BottomSheet>);
  const handle = screen.getByTestId("sheet-handle");
  fireEvent.touchStart(handle, { touches: [{ clientY: 100 }] });
  fireEvent.touchEnd(handle, { changedTouches: [{ clientY: 220 }] });
  expect(close).toHaveBeenCalled();
});

test("a short drag does not close the sheet", () => {
  const close = vi.fn();
  render(<BottomSheet open onClose={close} title="Keranjang">isi</BottomSheet>);
  const handle = screen.getByTestId("sheet-handle");
  fireEvent.touchStart(handle, { touches: [{ clientY: 100 }] });
  fireEvent.touchEnd(handle, { changedTouches: [{ clientY: 130 }] });
  expect(close).not.toHaveBeenCalled();
});

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>buka</button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Keranjang">
        <a href="#x">Beli</a>
      </BottomSheet>
    </>
  );
}

test("focus moves into the sheet and returns to the trigger on close", () => {
  render(<Harness />);
  const trigger = screen.getByRole("button", { name: "buka" });
  trigger.focus();
  fireEvent.click(trigger);
  expect(screen.getByRole("dialog")).toHaveFocus();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(trigger).toHaveFocus();
});
