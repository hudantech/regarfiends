"use client";

import { useEffect } from "react";
import { setSignedIn } from "@/lib/session-client";

/** Meneruskan status login dari server ke komponen klien (lihat useSignedIn). */
export default function SessionSync({ signedIn }: { signedIn: boolean }) {
  useEffect(() => setSignedIn(signedIn), [signedIn]);
  return null;
}
