import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import EditProfilForm from "@/components/profil/EditProfilForm";
import { MyBio, MyIdentity, MyUsername } from "@/components/profil/MyProfile";
import { getCurrentUser } from "@/lib/data";
import { clearProfileEdit, saveProfileEdit } from "@/lib/profile-edit";
import { bioError, nameError, normalizeUsername, usernameError } from "@/lib/profile-rules";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(() => {
  clearProfileEdit();
  push.mockReset();
});

test("username rules", () => {
  expect(normalizeUsername("@Sari Lari")).toBe("sarilari");
  expect(usernameError("sa", [])).toMatch(/Minimal 3/);
  expect(usernameError("sari-lari", [])).toMatch(/Hanya huruf kecil/);
  expect(usernameError(".sari", [])).toMatch(/diawali/);
  expect(usernameError("sari..lari", [])).toMatch(/dua titik/);
  expect(usernameError("dimas.mancing", ["dimas.mancing"])).toMatch(/sudah dipakai/);
  expect(usernameError("sari.lari_2", [])).toBeNull();
  expect(nameError("   ")).toMatch(/wajib/);
  expect(bioError("x".repeat(81))).toMatch(/Maksimal 80/);
});

async function renderForm() {
  const { creator } = await getCurrentUser();
  render(<EditProfilForm creator={creator} taken={["dimas.mancing", "regarsport_official"]} />);
}

test("starts from the account data; Simpan stays disabled until something changes", async () => {
  await renderForm();
  expect(screen.getByLabelText("Nama")).toHaveValue("Sari");
  expect(screen.getByLabelText("Username")).toHaveValue("sari.lari");
  expect(screen.getByLabelText("Bio")).toHaveValue("Admin komunitas lari pagi. Jersey custom tim kami dari Regar 🏃‍♀️");
  expect(screen.getByRole("button", { name: "Simpan" })).toBeDisabled();
});

test("shows username errors and blocks saving", async () => {
  await renderForm();
  const username = screen.getByLabelText("Username");
  await userEvent.clear(username);
  await userEvent.type(username, "Dimas.Mancing");
  expect(username).toHaveValue("dimas.mancing");
  expect(screen.getByText("Username ini sudah dipakai akun lain.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Simpan" })).toBeDisabled();
});

test("saving stores the changes and returns to the profile, which shows them", async () => {
  await renderForm();
  await userEvent.clear(screen.getByLabelText("Nama"));
  await userEvent.type(screen.getByLabelText("Nama"), "Sari Pelari");
  await userEvent.clear(screen.getByLabelText("Username"));
  await userEvent.type(screen.getByLabelText("Username"), "sari.pelari");
  await userEvent.clear(screen.getByLabelText("Bio"));
  await userEvent.type(screen.getByLabelText("Bio"), "Lari tiap pagi");
  expect(screen.getByText("Tautan profilmu: regarfriends/u/sari.pelari")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Simpan" }));
  expect(push).toHaveBeenCalledWith("/profil");
  expect(JSON.parse(localStorage.getItem("rf_profil")!)).toMatchObject({ displayName: "Sari Pelari", username: "sari.pelari", bio: "Lari tiap pagi" });

  const { creator } = await getCurrentUser();
  render(
    <>
      <MyUsername fallback={creator.username} />
      <MyIdentity creator={creator} />
      <MyBio fallback={creator.bio} />
    </>,
  );
  expect(screen.getByText("@sari.pelari")).toBeInTheDocument();
  expect(screen.getAllByText("Sari Pelari").length).toBeGreaterThan(0);
  expect(screen.getAllByText("Lari tiap pagi").length).toBeGreaterThan(0);
});

test("a saved photo can be removed", async () => {
  const { creator } = await getCurrentUser();
  saveProfileEdit({ username: "sari.lari", displayName: "Sari", bio: "", photo: "data:image/jpeg;base64,AAAA" });
  render(<EditProfilForm creator={creator} taken={[]} />);
  await userEvent.click(screen.getByRole("button", { name: "Hapus foto" }));
  expect(screen.queryByRole("button", { name: "Hapus foto" })).toBeNull();
  expect(screen.getByRole("button", { name: "Simpan" })).toBeEnabled();
});
