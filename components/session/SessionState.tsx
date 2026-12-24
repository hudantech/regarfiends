import { loginPasswordAktif } from "@/lib/api";
import { isSignedIn } from "@/lib/session";
import SessionSync from "./SessionSync";

/** Server component: baca cookie sesi. Bungkus dengan <Suspense> agar sisa halaman tetap statis. */
export default async function SessionState() {
  return <SessionSync signedIn={await isSignedIn()} loginPassword={loginPasswordAktif()} />;
}
