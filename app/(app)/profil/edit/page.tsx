import { Suspense } from "react";
import { User01 } from "@untitledui-pro/icons/line";
import PageTopBar from "@/components/nav/PageTopBar";
import EditProfilForm from "@/components/profil/EditProfilForm";
import BelumMasuk from "@/components/unggah/BelumMasuk";
import { getCreators, getCurrentUser } from "@/lib/data";
import { apiAktif } from "@/lib/api";
import { isSignedIn } from "@/lib/session";

const back = { href: "/profil", label: "Kembali ke profil" };

export default function EditProfilPage() {
  return (
    <div className="page-scroll">
      <Suspense fallback={<PageTopBar title="Edit profil" back={back} />}>
        <EditProfilContent />
      </Suspense>
    </div>
  );
}

async function EditProfilContent() {
  if (!(await isSignedIn())) {
    return (
      <>
        <PageTopBar title="Edit profil" back={back} />
        <BelumMasuk Icon={User01} title="Masuk untuk mengubah profilmu" description="Foto, nama, username, dan bio tersimpan di akunmu." />
      </>
    );
  }
  // Dengan backend, username yang sudah dipakai diperiksa di sana saat disimpan.
  const online = apiAktif();
  const [{ creator }, others] = await Promise.all([getCurrentUser(), online ? [] : getCreators()]);
  return <EditProfilForm creator={creator} taken={others.map((c) => c.username)} online={online} />;
}
