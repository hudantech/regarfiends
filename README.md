# Regarfriends (web)

Prototype aplikasi video pendek untuk ekosistem Regar: tonton konten kreator, lihat produknya di keranjang kuning, lalu pesan di regarmarket.id.

Dibuat dengan Next.js 16, React 19, Tailwind CSS 4, dan TypeScript.

## Menjalankan

Butuh Node.js 22.12+ atau 24.

```bash
npm install
npm run dev      # http://localhost:3000
```

Sebelum commit:

```bash
npm test
npm run lint
npx tsc --noEmit
```

## Environment variable

Keduanya opsional saat development. Isi di `.env.local`.

| Nama | Default | Kegunaan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Alamat publik, untuk tautan bagikan dan pratinjaunya |
| `NEXT_PUBLIC_TITEN_URL` | `http://localhost:3001` | Alamat TITEN AI, untuk dashboard dan chat |

Isi keduanya sebelum `npm run build` untuk deploy. Kalau tidak, tautannya mengarah ke localhost.

## Halaman

| Rute | Isi |
|---|---|
| `/` | Feed |
| `/p/[id]` | Satu konten, tujuan tautan bagikan |
| `/jelajahi` | Jelajahi konten, produk, dan kreator |
| `/unggah` | Unggah konten (perlu masuk) |
| `/notif` | Notifikasi |
| `/profil` | Profil dan konten sendiri (perlu masuk) |
| `/perjalanan-kreator` | Landing page untuk calon kreator |

## Struktur

- `app/`: rute. `(app)` untuk aplikasi, `(landing)` untuk landing page.
- `components/`: komponen, dikelompokkan per fitur.
- `lib/data/`: data. Halaman mengambilnya lewat `lib/data/index.ts`.
- `lib/unggah/rules.ts`: aturan kecocokan produk, segmen, dan kategori saat unggah.
- `lib/links.ts`: tautan ke TITEN dan RegarMarket.
- `tests/`: test Vitest.

## Yang masih tiruan

- **Data:** feed, kreator, notifikasi, dan penghasilan adalah data dummy. Untuk memakai API, ganti isi fungsi di `lib/data/index.ts`.
- **Login:** hanya cookie `rf_sesi`, tanpa autentikasi. Lihat `lib/session.ts`.
- **Konten yang diunggah:** hanya tersimpan di browser pengguna (localStorage dan IndexedDB). Orang lain tidak bisa melihatnya, dan tautan bagikannya mengarah ke feed.
