import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import VideoMedia from "@/components/feed/VideoMedia";

let play: ReturnType<typeof vi.fn>;
let pause: ReturnType<typeof vi.fn>;

beforeEach(() => {
  play = vi.fn().mockResolvedValue(undefined);
  pause = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play as never);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause as never);
});
afterEach(() => vi.restoreAllMocks());

describe("VideoMedia", () => {
  test("plays when active and pauses when it leaves the screen", () => {
    const { rerender } = render(<VideoMedia src="/v.mp4" isActive muted onToggleMute={() => {}} />);
    expect(play).toHaveBeenCalled();
    rerender(<VideoMedia src="/v.mp4" isActive={false} muted onToggleMute={() => {}} />);
    expect(pause).toHaveBeenCalled();
  });

  test("tapping the video pauses it and shows the play icon", async () => {
    render(<VideoMedia src="/v.mp4" isActive muted onToggleMute={() => {}} />);
    await userEvent.click(screen.getByTestId("video-tap"));
    expect(pause).toHaveBeenCalled();
    expect(screen.getByLabelText("Putar video")).toBeInTheDocument();
  });

  test("shows the play icon when the browser blocks autoplay", async () => {
    play.mockRejectedValueOnce(new DOMException("blocked", "NotAllowedError"));
    render(<VideoMedia src="/v.mp4" isActive muted onToggleMute={() => {}} />);
    expect(await screen.findByLabelText("Putar video")).toBeInTheDocument();
  });

  test("the speaker button asks to toggle sound", async () => {
    const onToggleMute = vi.fn();
    render(<VideoMedia src="/v.mp4" isActive muted onToggleMute={onToggleMute} />);
    await userEvent.click(screen.getByRole("button", { name: "Nyalakan suara" }));
    expect(onToggleMute).toHaveBeenCalled();
  });
});
