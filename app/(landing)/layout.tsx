import { Suspense } from "react";
import SessionState from "@/components/session/SessionState";

/** Halaman landing: status login ikut disinkronkan, agar tombolnya bisa menyesuaikan (Daftar/Masuk atau Buat konten). */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <SessionState />
      </Suspense>
    </>
  );
}
