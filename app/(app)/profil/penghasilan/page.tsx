import { Suspense } from "react";
import { Wallet02 } from "@untitledui-pro/icons/line";
import PageTopBar from "@/components/nav/PageTopBar";
import RiwayatSaldo from "@/components/penghasilan/RiwayatSaldo";
import SaldoSummary from "@/components/penghasilan/SaldoSummary";
import BelumMasuk from "@/components/unggah/BelumMasuk";
import { getEarningsDetail } from "@/lib/data";
import { isSignedIn } from "@/lib/session";

const back = { href: "/profil", label: "Kembali ke profil" };

export default function PenghasilanPage() {
  return (
    <div className="page-scroll bg-surface-chip/50">
      <PageTopBar title="Penghasilan" back={back} />
      <Suspense fallback={null}>
        <PenghasilanContent />
      </Suspense>
    </div>
  );
}

async function PenghasilanContent() {
  if (!(await isSignedIn())) {
    return (
      <BelumMasuk
        Icon={Wallet02}
        title="Masuk untuk melihat penghasilanmu"
        description="Saldo komisi dan riwayat penarikan tersimpan di akunmu."
      />
    );
  }
  const { earnings, history } = await getEarningsDetail();
  return (
    <div className="flex min-h-[calc(100%-3.5rem)] flex-col gap-3 pt-4">
      <div className="px-4">
        <SaldoSummary earnings={earnings} />
      </div>
      <RiwayatSaldo history={history} />
    </div>
  );
}
