import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import FollowButton from "@/components/profil/FollowButton";
import FollowList from "@/components/profil/FollowList";
import { getCreatorProfile, getFollowing } from "@/lib/data";
import { setSignedIn } from "@/lib/session-client";

beforeEach(() => act(() => setSignedIn(true)));

test("getCreatorProfile returns the account, its posts and the follow relationship", async () => {
  const dimas = await getCreatorProfile("dimas.mancing");
  expect(dimas?.creator.displayName).toBe("Dimas Mancing");
  expect(dimas?.posts.map((p) => p.id)).toEqual(["post-1"]);
  expect([dimas?.iFollow, dimas?.followsMe]).toEqual([true, true]);
  expect((await getCreatorProfile("budi.sepeda"))?.posts).toEqual([]);
  expect(await getCreatorProfile("tidak.ada")).toBeUndefined();
});

test("follow button toggles between Ikuti balik and Teman for a follower", async () => {
  render(<FollowButton username="budi.sepeda" iFollow={false} followsMe />);
  await userEvent.click(screen.getByRole("button", { name: "Ikuti @budi.sepeda" }));
  expect(screen.getByRole("button", { name: "Berhenti mengikuti @budi.sepeda" })).toHaveTextContent("Teman");
});

test("signed out: follow button reads Ikuti and asks to sign in", async () => {
  act(() => setSignedIn(false));
  render(<FollowButton username="dimas.mancing" iFollow followsMe />);
  const btn = screen.getByRole("button", { name: "Ikuti @dimas.mancing" });
  expect(btn).toHaveTextContent(/^Ikuti$/);
  await userEvent.click(btn);
  expect(screen.getByRole("dialog", { name: "Masuk untuk mengikuti kreator" })).toBeInTheDocument();
});

test("rows in the follow list open that account's profile", async () => {
  render(<FollowList kind="mengikuti" items={await getFollowing()} />);
  expect(screen.getByRole("link", { name: /Rina Run/ })).toHaveAttribute("href", "/u/rina.run");
});
