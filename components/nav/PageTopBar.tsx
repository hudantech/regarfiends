import type { ReactNode } from "react";
import Logo from "./Logo";

export default function PageTopBar({ title, right }: { title?: string; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between bg-canvas px-4 pt-[env(safe-area-inset-top)]">
      {title ? <h1 className="text-xl leading-[1.3] font-semibold text-ink">{title}</h1> : <Logo />}
      {right}
    </header>
  );
}
