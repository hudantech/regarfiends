import type { Creator, EarningEntry, Earnings, Notification, Post, Product } from "@/lib/types";
import type { Barcode } from "@/lib/unggah/rules";

// Semua data di file ini adalah DUMMY untuk prototype (PRD Fase 1).

const NATARU_SEGMENTS = ["komunitas--keluarga", "komunitas--keagamaan"];

export const products: Product[] = [
  { code: "DSSBLM281588", name: "Verywell Dvn", price: 138995, category: "Sublime", image: "/media/verywell-dvn.png", motif: "/media/verywell-dvn.png", kind: "custom", categoryId: "jersey", segmentIds: ["olahraga--sepak-bola", "olahraga--futsal"] },
  { code: "DSSBLM280378", name: "Toser Dvn", price: 138663, category: "Sublime", image: "/media/toser-dvn.png", motif: "/media/toser-dvn.png", kind: "custom", categoryId: "jersey", segmentIds: ["olahraga--basket"] },
  { code: "DSSBLMOB276213", name: "Runwear Lekbong", price: 77237, category: "Sublime", image: "/media/runwear-lekbong.png", motif: "/media/runwear-lekbong.png", kind: "custom", categoryId: "jersey", segmentIds: ["olahraga--lari"] },
  { code: "DSSBLM166325", name: "Jersey Mancing Phoenix", price: 126999, category: "Sublime", kind: "custom", categoryId: "jersey", segmentIds: ["hobi--memancing"] },
  { code: "DSSBLM184866", name: "Hoodie Running Edition 3", price: 136999, category: "Sublime", kind: "custom", categoryId: "jaket-olahraga", segmentIds: ["olahraga--lari"] },
  { code: "DSBRDR324924", name: "Kemeja Nataru Maroon", price: 149999, category: "Bordir", image: "/media/nataru-3.jpeg", kind: "custom", categoryId: "kemeja", segmentIds: NATARU_SEGMENTS },
  { code: "DSSBLM324915", name: "Kemeja Nataru Merah Lengan Panjang", price: 159999, category: "Sublime", image: "/media/nataru-2.jpeg", kind: "custom", categoryId: "kemeja", segmentIds: NATARU_SEGMENTS },
  { code: "DSSBLM324921", name: "Kemeja Nataru Hijau", price: 154999, category: "Sublime", image: "/media/nataru-2.jpeg", kind: "custom", categoryId: "kemeja", segmentIds: NATARU_SEGMENTS },
];

export const creators: Creator[] = [
  {
    username: "regarsport_official",
    displayName: "Regarsport",
    bio: "Sportswear beyond limits. Belanja di regarmarket.id",
    followers: 128400,
    following: 12,
    likes: 2310000,
    verified: true,
  },
  {
    username: "dimas.mancing",
    displayName: "Dimas Mancing",
    bio: "Mancing tiap akhir pekan 🎣",
    followers: 8420,
    following: 311,
    likes: 96100,
  },
  {
    username: "sari.lari",
    displayName: "Sari",
    bio: "Admin komunitas lari pagi. Jersey custom tim kami dari Regar 🏃‍♀️",
    followers: 3150,
    following: 204,
    likes: 41800,
  },
  {
    username: "rina.run",
    displayName: "Rina Run",
    bio: "Pacer komunitas lari pagi 🏃‍♀️ 5K tiap Minggu",
    followers: 2140,
    following: 388,
    likes: 15600,
  },
  {
    username: "tim.voli.garuda",
    displayName: "Tim Voli Garuda",
    bio: "Tim voli antar-kampung. Jersey custom, semangat juara 🏐",
    followers: 5310,
    following: 96,
    likes: 42800,
  },
  {
    username: "ayu.badminton",
    displayName: "Ayu Badminton",
    bio: "Main badminton tiap Rabu malam 🏸",
    followers: 1870,
    following: 452,
    likes: 9800,
  },
  {
    username: "gowes.bandung",
    displayName: "Gowes Bandung",
    bio: "Komunitas gowes akhir pekan. Rute: Dago – Lembang 🚴",
    followers: 6720,
    following: 140,
    likes: 51200,
  },
  {
    username: "raka.basket",
    displayName: "Raka Basket",
    bio: "Point guard. Streetball tiap sore 🏀",
    followers: 960,
    following: 510,
    likes: 4300,
  },
  {
    username: "nadia.yoga",
    displayName: "Nadia Yoga",
    bio: "Instruktur yoga & pilates. Kelas pagi di taman kota 🧘‍♀️",
    followers: 4480,
    following: 215,
    likes: 38900,
  },
  {
    username: "fajar.trail",
    displayName: "Fajar Trail",
    bio: "Trail run & hiking. Gunung adalah gym terbaik ⛰️",
    followers: 3020,
    following: 177,
    likes: 21700,
  },
  {
    username: "budi.sepeda",
    displayName: "Budi Sepeda",
    bio: "Sepeda santai keliling kota 🚲",
    followers: 740,
    following: 620,
    likes: 2100,
  },
  {
    username: "lina.senam",
    displayName: "Lina Senam",
    bio: "Senam aerobik ibu-ibu kompleks tiap Jumat 💃",
    followers: 1230,
    following: 301,
    likes: 6400,
  },
];

export const posts: Post[] = [
  {
    id: "post-1",
    creator: "dimas.mancing",
    media: { kind: "video", src: "/media/video-1.mp4" },
    caption:
      "Ternyata begini cara Regarmarket memastikan pesanan siap dikirim 📦 Jersey mancing pesananku juga lewat proses ini sebelum sampai rumah! #regarsport #mancing",
    productCodes: ["DSSBLM281588"],
    likes: 12400,
    comments: 318,
    saves: 1020,
    shares: 211,
  },
  {
    id: "post-2",
    creator: "regarsport_official",
    media: {
      kind: "carousel",
      images: ["/media/nataru-1.jpeg", "/media/nataru-2.jpeg", "/media/nataru-3.jpeg"],
    },
    caption:
      "3 ide apparel untuk meriahkan momen Nataru! Pilih model dan desain yang paling sesuai gayamu 🎄 #nataru #regarmarket",
    productCodes: ["DSSBLM280378"],
    likes: 48200,
    comments: 1250,
    saves: 5300,
    shares: 960,
  },
  {
    id: "post-3",
    creator: "sari.lari",
    media: { kind: "video", src: "/media/video-2.mp4" },
    caption:
      "Intip update bahan dari Regarsport buat pesanan hoodie Running Edition 3 komunitas lari kami! Bahannya ringan dan nggak gerah walau dipakai lari sampai 10K. Desainnya kami pilih bareng-bareng, warnanya ngejreng biar gampang saling cari di keramaian. Kami lari tiap Minggu jam 5.30, yang mau gabung kabari di komentar ya! #regarfriends #larikomunitas #runningedition",
    productCodes: ["DSSBLMOB276213", "TIDAKADA999"],
    segmentId: "olahraga--lari",
    categoryId: "jersey",
    likes: 3120,
    comments: 87,
    saves: 240,
    shares: 35,
  },
];

export const currentUsername = "sari.lari";

/** Akun yang diikuti pengguna saat ini (tab Mengikuti). */
export const followingUsernames = [
  "dimas.mancing",
  "regarsport_official",
  "rina.run",
  "tim.voli.garuda",
  "ayu.badminton",
  "gowes.bandung",
  "raka.basket",
  "nadia.yoga",
  "fajar.trail",
];

/** Akun yang mengikuti pengguna saat ini; yang juga diikuti balik menjadi Teman. */
export const followerUsernames = ["dimas.mancing", "rina.run", "ayu.badminton", "raka.basket", "budi.sepeda", "lina.senam"];

/** Produk yang disimpan pengguna sebagai favorit di akun RegarMarket-nya. */
export const regarmarketFavoriteCodes = ["DSSBLM281588", "DSSBLMOB276213", "DSSBLM184866", "DSBRDR324924"];

export const likedPostIds = ["post-1", "post-2"];

export const earnings: Earnings = { monthTotal: 245000, pending: 82000, withdrawable: 118000, inTransfer: 45000 };

/** Riwayat saldo, terbaru dulu. Jumlah per status cocok dengan `earnings` (dapat ditarik, sedang ditransfer); komisi tertahan belum masuk riwayat, komisi batal tercatat. */
export const earningHistory: EarningEntry[] = [
  { id: "e4", direction: "out", kind: "batal", title: "Komisi batal · Kemeja Nataru Hijau", detail: "Pembeli membatalkan pesanan RM-87720", amount: 15500, date: "2026-12-28", time: "11.10", status: "dibatalkan" },
  { id: "e6", direction: "in", kind: "komisi", title: "Komisi Toser Dvn", detail: "Pesanan RM-87102 · 4 barang", amount: 52000, date: "2026-12-24", time: "08.15", status: "dapat-ditarik" },
  { id: "e7", direction: "out", kind: "penarikan", title: "Tarik saldo ke BCA ••4821", detail: "Estimasi masuk 1–2 hari kerja", amount: 45000, date: "2026-12-22", time: "20.01", status: "ditransfer" },
  { id: "e8", direction: "in", kind: "komisi", title: "Komisi Jersey Mancing Phoenix", detail: "Pesanan RM-86650", amount: 38500, date: "2026-12-20", time: "13.27", status: "dapat-ditarik" },
  { id: "e9", direction: "in", kind: "komisi", title: "Komisi Kemeja Nataru Maroon", detail: "Pesanan RM-86412", amount: 27500, date: "2026-12-18", time: "10.48", status: "dapat-ditarik" },
  { id: "e10", direction: "out", kind: "penarikan", title: "Tarik saldo ke BCA ••4821", detail: "Sudah masuk ke rekening", amount: 120000, date: "2026-12-15", time: "07.30", status: "berhasil" },
  { id: "e11", direction: "in", kind: "komisi", title: "Komisi Runwear Lekbong", detail: "Pesanan RM-85930 · 3 barang", amount: 56000, date: "2026-12-10", time: "15.12", status: "berhasil" },
  { id: "e12", direction: "in", kind: "komisi", title: "Komisi Hoodie Running Edition 3", detail: "Pesanan RM-85514 · konten Jersey tim lari", amount: 64000, date: "2026-12-08", time: "18.40", status: "berhasil" },
];

export const notifications: Notification[] = [
  { id: "n1", type: "sale", actor: "regarmarket", text: "Runwear Lekbong terjual lewat kontenmu · komisi Rp7.700", time: "5 mnt", read: false },
  { id: "n2", type: "like", actor: "dimas.mancing", text: "menyukai videomu", time: "12 mnt", read: false },
  { id: "n3", type: "comment", actor: "rina.run", text: "berkomentar: \"Minggu depan ikut ya kak!\"", time: "1 jam", read: false },
  { id: "n4", type: "follow", actor: "budi.sepeda", text: "mulai mengikutimu", time: "3 jam", read: true },
  { id: "n5", type: "sale", actor: "regarmarket", text: "Runwear Lekbong terjual lewat kontenmu · komisi Rp7.700", time: "1 hari", read: true },
  { id: "n6", type: "like", actor: "regarsport_official", text: "menyukai videomu", time: "2 hari", read: true },
];

export const barcodes: Barcode[] = [
  {
    code: "RGR-PO-261001",
    po: "PO-261001",
    productCode: "DSCSTM410101",
    segmentId: "olahraga--lari",
    categoryId: "jersey",
    kind: "custom",
    sku: null,
    sourceDesignId: "DESAIN-TIM-LARI",
  },
  {
    code: "RGR-PO-261002",
    po: "PO-261002",
    productCode: "DSRDYS420201",
    segmentId: "olahraga--bersepeda",
    categoryId: "jersey",
    kind: "ready",
    sku: "RS-JERSEY-TEAL-L",
    sourceDesignId: "READY-DESAIN-01",
  },
];
