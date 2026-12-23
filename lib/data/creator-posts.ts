import type { Post } from "@/lib/types";
import { catalogProducts } from "./catalog-products";
import { productMotifs } from "./product-motifs";

// DUMMY: konten lama tiap kreator. Hanya tampil di front page kreator (/p/<id>), tidak di Beranda.

const CERITA = [
  (n: string) => `${n} dengan desain pilihan sendiri. Nama dan logo tim bisa ditambahkan. #regarsport #custom`,
  (n: string) => `Lihat detail ${n} dari dekat: warna tajam dan jahitannya rapi. #regarsport`,
  (n: string) => `Seragam komunitasmu mulai dari sini. ${n}, siap dibuat sesuai ukuran tiap anggota. #komunitas #regarsport`,
  (n: string) => `Banyak yang tanya soal ${n}. Cek ukuran dan bahannya di keranjang kuning ya! #regarmarket`,
];

// 29 konten + post-2 = 30 keranjang kuning, untuk menunjukkan batas tampil 15.
const regarsport: Post[] = catalogProducts
  .filter((p) => p.kind === "custom" && productMotifs[p.code])
  .slice(0, 29)
  .map((p, i) => ({
    id: `regarsport-${i + 1}`,
    creator: "regarsport_official",
    media: { kind: "carousel", images: [productMotifs[p.code]] },
    caption: CERITA[i % CERITA.length](p.name),
    productCodes: [p.code],
    likes: 21400 - i * 610,
    comments: 540 - i * 14,
    saves: 1900 - i * 52,
    shares: 310 - i * 9,
  }));

export const creatorPosts: Post[] = [
  ...regarsport,
  {
    id: "dimas-1",
    creator: "dimas.mancing",
    media: { kind: "carousel", images: [productMotifs.DSSBLM166325] },
    caption: "Desain jersey mancing yang kupakai tiap akhir pekan. Adem buat seharian di spot 🎣 #mancing #regarsport",
    productCodes: ["DSSBLM166325"],
    likes: 5300,
    comments: 142,
    saves: 410,
    shares: 77,
  },
];
