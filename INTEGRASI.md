# Integrasi backend

Web memakai backend (repo `api`) bila dua variabel ini diisi di `.env.local`. Tanpa keduanya, web memakai data dummy dan menyimpan unggahan di browser.

| Nama | Isi |
|---|---|
| `API_URL` | Alamat backend, mis. `http://127.0.0.1:4000` |
| `API_KEY` | Sama dengan `API_KEY` di env backend. Rahasia, jangan diberi awalan `NEXT_PUBLIC_` |
| `LOGIN_PASSWORD` | Opsional. `1` = tampilkan username dan password untuk akun dummy di lokal. Tanpa ini tombol Masuk menuju TITEN |

## File integrasi

| File | Isi |
|---|---|
| `lib/api.ts` | Memanggil backend dengan kunci dan token sesi dari cookie |
| `lib/session.ts`, `lib/session-actions.ts`, `components/session/MasukForm.tsx` | Tombol Masuk dan Keluar, dan sesinya |
| `lib/sso.ts`, `lib/sso-mulai.ts`, `app/sso/`, `app/(app)/masuk-gagal/` | Masuk lewat `auth.titen.id`. TITEN selalu kembali ke `http://<host>/sso`, jadi hosting harus mengalihkan http ke https |
| `lib/data/backend.ts` | Data dari backend |
| `lib/data/halaman.ts` | Data siap pakai per halaman, dari backend atau dummy |
| `lib/feed-actions.ts` | Suka, simpan, ikuti, bagikan, hapus, tandai notifikasi dibaca |
| `lib/unggah/kirim.ts` | Mengirim unggahan |
| `app/api/` | Pintu dari browser ke backend: halaman feed dan unggahan |
| `components/feed/useFeedPages.ts`, `useSakelar.ts` | Feed bertahap; tombol yang menyimpan ke backend |

Komponen tampilan hanya memanggil file di atas. `item.viewer` ada = konten itu dari backend.

## Masih dummy

Penghasilan (termasuk notifikasi penjualan) dan barcode packing. Login tanpa backend juga tiruan: langsung masuk sebagai `sari.lari`. Komentar sudah ada di backend, tapi belum ada tampilannya.
