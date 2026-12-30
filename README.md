# Regarfriends (web)

Aplikasi video pendek untuk ekosistem Regar: tonton konten kreator, lihat produknya di keranjang kuning, lalu pesan di regarmarket.id.

Dibuat dengan Next.js 16, React 19, Tailwind CSS 4, dan TypeScript.

## Menjalankan

Butuh Node.js 22.12+ atau 24, dan token Untitled UI PRO di `.npmrc` milikmu sendiri (`~/.npmrc`) untuk paket ikonnya.

```bash
npm install
npm run dev      # http://localhost:3000
```

Tanpa backend, web memakai data dummy. Cara menyambungkannya ada di [INTEGRASI.md](INTEGRASI.md).

Sebelum commit:

```bash
npm test
npm run lint
npx tsc --noEmit
```

## Environment variable

| Nama | Default | Kegunaan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Alamat publik, untuk tautan bagikan dan pratinjaunya |
| `NEXT_PUBLIC_TITEN_URL` | `http://localhost:3001` | Alamat TITEN AI, untuk dashboard dan chat |
| `NEXT_PUBLIC_REGARMARKET_URL` | `https://regarmarket.id` | Alamat RegarMarket untuk memilih produk saat unggah |

Isi dua yang pertama sebelum `npm run build` untuk deploy. Kalau tidak, tautannya mengarah ke localhost. Variabel backend ada di [INTEGRASI.md](INTEGRASI.md).

## Branch

| Branch | Isi |
|---|---|
| `main` | Aplikasi jadi: UI dan integrasi backend |
| `v1.0.0`, `v1.0.0_alif_prttyp` | Prototipe UI dengan data dummy. Integrasi tidak pernah masuk ke sini |

Arahnya selalu satu: prototipe ke `main`. Setiap ada update UI:

```bash
git switch main && git pull
git switch -c update-ui
git merge origin/v1.0.0
# selesaikan konflik, jalankan pemeriksaan di atas, lalu gabungkan ke main
```

- Pakai `merge`, bukan salin file atau squash, supaya git tahu bagian mana yang sudah pernah digabung.
- Kalau konflik: tampilan ikut prototipe, sumber data dan aksi ikut `main`.
- Logika integrasi ditaruh di file sendiri (daftarnya di [INTEGRASI.md](INTEGRASI.md)), supaya file tampilan sesedikit mungkin berubah.
