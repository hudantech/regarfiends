"use client";

import { useEffect } from "react";
import { setLoginPassword, setSignedIn } from "@/lib/session-client";

/** Meneruskan status login dari server ke komponen klien (lihat useSignedIn). */
export default function SessionSync({ signedIn, loginPassword }: { signedIn: boolean; loginPassword: boolean }) {
  useEffect(() => setSignedIn(signedIn), [signedIn]);
  useEffect(() => setLoginPassword(loginPassword), [loginPassword]);
  return null;
}
