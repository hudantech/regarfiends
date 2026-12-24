# Integrasi backend

Web memakai backend (repo `api`) bila dua variabel ini diisi di `.env.local`. Tanpa keduanya, web memakai data dummy dan menyimpan unggahan di browser.

| Nama | Isi |
|---|---|
| `API_URL` | Alamat backend, mis. `http://127.0.0.1:4000` |
| `API_KEY` | Sama dengan `API_KEY` di env backend. Rahasia, jangan diberi awalan `NEXT_PUBLIC_` |

## File integrasi

| File | Isi |
|---|---|
| `lib/api.ts` | Memanggil backend dengan kunci dan pengguna dari sesi |
| `lib/data/backend.ts` | Data dari backend |
| `lib/data/halaman.ts` | Data siap pakai per halaman, dari backend atau dummy |
| `lib/feed-actions.ts` | Suka, simpan, ikuti, bagikan, hapus |
| `lib/unggah/kirim.ts` | Mengirim unggahan |
| `app/api/` | Pintu dari browser ke backend: halaman feed dan unggahan |
| `components/feed/useFeedPages.ts`, `useSakelar.ts` | Feed bertahap; tombol yang menyimpan ke backend |

Komponen tampilan hanya memanggil file di atas. `item.viewer` ada = konten itu dari backend.

## Masih dummy

Login (selalu `sari.lari`), penghasilan, notifikasi, dan barcode packing. Komentar sudah ada di backend, tapi belum ada tampilannya.
