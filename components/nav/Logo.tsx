import Image from "next/image";
import logo from "@/public/brand/RF_Logo_Primary_RGB.png";

// Logo resmi Regarfriends (RF_Logo_Primary_RGB) + wordmark.
export default function Logo() {
  return (
    <span className="flex items-center gap-2" aria-label="Regarfriends">
      <Image src={logo} alt="" aria-hidden width={28} height={28} loading="eager" className="size-7" />
      <span aria-hidden className="text-base font-semibold text-ink">
        regarfriends
      </span>
    </span>
  );
}
