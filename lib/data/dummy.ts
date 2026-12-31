import type { Creator, EarningEntry, Earnings, Notification, Post, Product, RawComment } from "@/lib/types";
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
  {
    username: "dewi.renang",
    displayName: "Dewi Renang",
    bio: "Pelatih renang anak & dewasa di Surabaya 🏊",
    followers: 9200,
    following: 410,
    likes: 31000,
  },
  {
    username: "andi.futsal",
    displayName: "Andi Futsal",
    bio: "Kapten tim futsal kantor, main tiap Kamis malam ⚽",
    followers: 3600,
    following: 520,
    likes: 11800,
  },
  {
    username: "putri.tenis",
    displayName: "Putri Tenis",
    bio: "Tenis meja & lapangan, apa aja asal keringetan 🎾",
    followers: 2500,
    following: 380,
    likes: 7300,
  },
  {
    username: "bayu.mancing",
    displayName: "Bayu Mancing",
    bio: "Mancing laut tiap akhir pekan, Pantai Utara 🎣",
    followers: 910,
    following: 270,
    likes: 2900,
  },
  {
    username: "sinta.foto",
    displayName: "Sinta Foto",
    bio: "Fotografer komunitas lari & sepeda 📸",
    followers: 450,
    following: 600,
    likes: 1500,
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
    segmentId: "hobi--memancing",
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
    segmentId: "event--peringatan-hari-besar",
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

/** Konten tambahan yang hanya tampil di Jelajahi (belum masuk Beranda). */
export const explorePosts: Post[] = [
  { id: "jel-1", creator: "rina.run", media: { kind: "carousel", images: ["/media/runwear-lekbong.png"] }, caption: "Jersey baru buat race 10K bulan depan, adem banget dipakai lari pagi 🏃‍♀️ #larikomunitas #regarsport", productCodes: ["DSSBLMOB276213"], segmentId: "olahraga--lari", likes: 2840, comments: 64, saves: 190, shares: 22 },
  { id: "jel-2", creator: "tim.voli.garuda", media: { kind: "carousel", images: ["/media/jersey-voli-1.jpeg", "/media/jersey-voli-2.jpeg"] }, caption: "Seragam tim voli putri kami sudah jadi! Warnanya pas sama logo klub 🏐 #voli #regarsport", productCodes: [], segmentId: "olahraga--voli", likes: 5120, comments: 140, saves: 410, shares: 58 },
  { id: "jel-3", creator: "raka.basket", media: { kind: "carousel", images: ["/media/toser-dvn.png"] }, caption: "Jersey basket buat liga antar kampung, nomor punggung custom semua 🏀 #basket", productCodes: ["DSSBLM280378"], segmentId: "olahraga--basket", likes: 3970, comments: 92, saves: 260, shares: 31 },
  { id: "jel-4", creator: "ayu.badminton", media: { kind: "video", src: "/media/video-2.mp4" }, caption: "Latihan rutin Sabtu pagi bareng klub, jersey kembaran biar makin kompak 🏸 #bulutangkis", productCodes: [], segmentId: "olahraga--bulu-tangkis", likes: 2210, comments: 47, saves: 120, shares: 14 },
  { id: "jel-5", creator: "fajar.trail", media: { kind: "carousel", images: ["/media/jersey-devens-thumb.jpeg"] }, caption: "Siap sepak bola sore bareng anak kompleks ⚽ Desain jersey kami pilih lewat voting grup #sepakbola #regarsport", productCodes: ["DSSBLM281588"], segmentId: "olahraga--sepak-bola", likes: 6730, comments: 210, saves: 520, shares: 77 },
  { id: "jel-6", creator: "gowes.bandung", media: { kind: "video", src: "/media/video-1.mp4" }, caption: "Gowes Minggu pagi rute Lembang, jersey komunitas baru pertama kali dipakai 🚴 #gowes #bersepeda", productCodes: [], segmentId: "olahraga--bersepeda", likes: 4380, comments: 118, saves: 300, shares: 45 },
  { id: "jel-7", creator: "budi.sepeda", media: { kind: "carousel", images: ["/media/verywell-dvn.png"] }, caption: "Jersey futsal kantor akhirnya datang, siap turnamen antar divisi 🔥 #futsal", productCodes: ["DSSBLM281588"], segmentId: "olahraga--futsal", likes: 1890, comments: 38, saves: 95, shares: 12 },
  { id: "jel-8", creator: "nadia.yoga", media: { kind: "carousel", images: ["/media/jersey-voli-2.jpeg"] }, caption: "Kaos renang klub anak-anak, bahannya cepat kering 🏊 #renang", productCodes: [], segmentId: "olahraga--renang", likes: 1540, comments: 29, saves: 80, shares: 9 },
  { id: "jel-9", creator: "rina.run", media: { kind: "video", src: "/media/video-2.mp4" }, caption: "Recap fun run komunitas kemarin, 120 pelari pakai jersey yang sama 💪 #larikomunitas", productCodes: ["DSSBLM184866"], segmentId: "olahraga--lari", likes: 8150, comments: 260, saves: 640, shares: 102 },
  { id: "jel-10", creator: "raka.basket", media: { kind: "carousel", images: ["/media/toser-dvn.png", "/media/verywell-dvn.png"] }, caption: "Dua pilihan desain jersey tim, kalian pilih yang mana? 🏀 #basket #regarsport", productCodes: ["DSSBLM280378"], segmentId: "olahraga--basket", likes: 2630, comments: 175, saves: 140, shares: 20 },
  { id: "jel-11", creator: "dimas.mancing", media: { kind: "carousel", images: ["/media/jersey-devens-thumb.jpeg"] }, caption: "Jersey mancing anti UV buat lomba di waduk minggu depan 🎣 #mancing", productCodes: ["DSSBLM166325"], segmentId: "hobi--memancing", likes: 3320, comments: 81, saves: 210, shares: 27 },
  { id: "jel-12", creator: "gowes.bandung", media: { kind: "carousel", images: ["/media/jersey-voli-1.jpeg"] }, caption: "Kaos komunitas sepeda edisi ulang tahun ke-5 🎉 #gowes", productCodes: [], segmentId: "komunitas--sepeda", likes: 2470, comments: 56, saves: 130, shares: 18 },
  { id: "jel-13", creator: "lina.senam", media: { kind: "video", src: "/media/video-1.mp4" }, caption: "Senam pagi lomba 17-an kompleks, kostum kembaran ibu-ibu 💃 #senam", productCodes: [], segmentId: "event--lomba", likes: 3060, comments: 99, saves: 150, shares: 40 },
];

/** Komentar contoh per konten. Penulis bisa kreator terdaftar atau penonton biasa. */
export const commentThreads: Record<string, RawComment[]> = {
  "post-1": [
    { id: "c1-1", author: "andre.k", text: "Proses QC-nya rapi banget, pantes jersey mancingku awet 👍", time: "2 jam", likes: 48, replies: [
      { id: "c1-1a", author: "dimas.mancing", text: "Betul bang, jahitannya juga kuat dipakai di laut", time: "1 jam", likes: 12 },
    ] },
    { id: "c1-2", author: "bayu.mancing", text: "Minimal order berapa pcs kak buat komunitas?", time: "3 jam", likes: 21, replies: [
      { id: "c1-2a", author: "dimas.mancing", text: "Bisa satuan kok, cek keranjang di bawah video ya", time: "3 jam", likes: 9 },
      { id: "c1-2b", author: "bayu.mancing", text: "Siap, makasih infonya!", time: "2 jam", likes: 2 },
    ] },
    { id: "c1-3", author: "mega_putri", text: "Packing-nya niat 😍", time: "5 jam", likes: 15 },
  ],
  "post-2": [
    { id: "c2-1", author: "rina.run", text: "Yang maroon cakep banget buat seragam keluarga pas Natal 🎄", time: "1 jam", likes: 132, replies: [
      { id: "c2-1a", author: "regarsport_official", text: "Bisa custom nama per anggota keluarga juga kak 🙌", time: "45 mnt", likes: 40 },
    ] },
    { id: "c2-2", author: "yoga.pratama", text: "Kemeja hijaunya ada ukuran anak?", time: "2 jam", likes: 57, replies: [
      { id: "c2-2a", author: "regarsport_official", text: "Ada kak, mulai ukuran 2 tahun", time: "2 jam", likes: 18 },
    ] },
    { id: "c2-3", author: "lina.senam", text: "Udah pesen buat arisan ibu-ibu, ditunggu ya min!", time: "4 jam", likes: 33 },
    { id: "c2-4", author: "andre.k", text: "Lengan panjangnya adem nggak kak dipakai siang?", time: "6 jam", likes: 11 },
  ],
  "post-3": [
    { id: "c3-1", author: "rina.run", text: "Minggu depan ikut ya kak! Start di mana?", time: "1 jam", likes: 24, replies: [
      { id: "c3-1a", author: "sari.lari", text: "Di GBK pintu 5 jam 5.30, ditunggu ya!", time: "50 mnt", likes: 8 },
    ] },
    { id: "c3-2", author: "fajar.trail", text: "Warnanya ngejreng, gampang dicari di keramaian 🔥", time: "3 jam", likes: 17 },
    { id: "c3-3", author: "nadia.yoga", text: "Bahannya beneran nggak gerah? Mau bikin buat kelas yoga", time: "1 hari", likes: 6 },
  ],
  "jel-3": [
    { id: "cj3-1", author: "andi.futsal", text: "Nomor punggungnya rapi, sablon apa bordir bang?", time: "2 jam", likes: 14, replies: [
      { id: "cj3-1a", author: "raka.basket", text: "Sublim full bang, nggak luntur", time: "1 jam", likes: 5 },
    ] },
    { id: "cj3-2", author: "yoga.pratama", text: "Semangat liganya! 🏀", time: "4 jam", likes: 7 },
  ],
};

/** Komentar umum untuk konten yang belum punya contoh khusus. */
export const genericComments: RawComment[] = [
  { id: "g-1", author: "mega_putri", text: "Keren banget jerseynya! 🔥", time: "1 jam", likes: 18 },
  { id: "g-2", author: "andre.k", text: "Bikin di mana kak? Mau pesan buat tim juga", time: "3 jam", likes: 9 },
  { id: "g-3", author: "yoga.pratama", text: "Warnanya mantap, kompak semua 👏", time: "1 hari", likes: 4 },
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
