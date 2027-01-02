import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import FollowList from "@/components/profil/FollowList";
import { getFollowers, getFollowing } from "@/lib/data";

test("getFollowing and getFollowers describe the follow relationship both ways", async () => {
  expect((await getFollowing()).map((i) => [i.creator.username, i.followsMe])).toEqual([
    ["dimas.mancing", true],
    ["regarsport_official", false],
    ["rina.run", true],
    ["tim.voli.garuda", false],
    ["ayu.badminton", true],
    ["gowes.bandung", false],
    ["raka.basket", true],
    ["nadia.yoga", false],
    ["fajar.trail", false],
  ]);
  expect((await getFollowing()).every((i) => i.iFollow)).toBe(true);
  expect((await getFollowers()).map((i) => [i.creator.username, i.iFollow])).toEqual([
    ["dimas.mancing", true],
    ["rina.run", true],
    ["ayu.badminton", true],
    ["raka.basket", true],
    ["budi.sepeda", false],
    ["lina.senam", false],
  ]);
  expect((await getFollowers()).every((i) => i.followsMe)).toBe(true);
});

test("Mengikuti: mutual follows read as Teman; unfollowing a follower offers Ikuti balik", async () => {
  render(<FollowList kind="mengikuti" items={await getFollowing()} />);
  const list = screen.getByRole("list", { name: "Akun yang diikuti" });
  expect(within(list).getAllByRole("listitem")).toHaveLength(9);
  expect(within(list).getAllByRole("button", { name: /^Berhenti mengikuti/ }).filter((b) => b.textContent === "Teman")).toHaveLength(4);

  const dimas = screen.getByRole("button", { name: "Berhenti mengikuti @dimas.mancing" });
  expect(dimas).toHaveTextContent("Teman");
  const regar = screen.getByRole("button", { name: "Berhenti mengikuti @regarsport_official" });
  expect(regar).toHaveTextContent("Mengikuti");

  await userEvent.click(dimas);
  expect(screen.getByRole("button", { name: "Ikuti @dimas.mancing" })).toHaveTextContent("Ikuti balik");
  await userEvent.click(regar);
  expect(screen.getByRole("button", { name: "Ikuti @regarsport_official" })).toHaveTextContent(/^Ikuti$/);
});

test("Pengikut: followers not followed back get an Ikuti balik button", () => {
  const stranger = { username: "budi.sepeda", displayName: "Budi", bio: "", followers: 1, following: 1, likes: 0 };
  render(<FollowList kind="pengikut" items={[{ creator: stranger, iFollow: false, followsMe: true }]} />);
  expect(screen.getByRole("list", { name: "Pengikut" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Ikuti @budi.sepeda" })).toHaveTextContent("Ikuti balik");
});

test("search filters by name or username", async () => {
  render(<FollowList kind="mengikuti" items={await getFollowing()} />);
  const search = screen.getByRole("searchbox", { name: "Cari akun yang diikuti" });
  await userEvent.type(search, "regar");
  expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(1);
  await userEvent.clear(search);
  await userEvent.type(search, "zzz");
  expect(screen.queryByRole("list")).toBeNull();
  expect(screen.getByText(/Tidak ada akun yang cocok/)).toBeInTheDocument();
});

test("empty states differ per list", () => {
  const { unmount } = render(<FollowList kind="mengikuti" items={[]} />);
  expect(screen.getByText("Belum mengikuti siapa pun")).toBeInTheDocument();
  unmount();
  render(<FollowList kind="pengikut" items={[]} />);
  expect(screen.getByText("Belum ada pengikut")).toBeInTheDocument();
});
