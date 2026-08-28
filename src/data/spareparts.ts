export type SparepartCategory = "Rem & Ban" | "Mesin" | "Kelistrikan" | "Transmisi";

export interface Sparepart {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: SparepartCategory;
  description: string;
  inStock: boolean;
}

export const categories: SparepartCategory[] = [
  "Rem & Ban",
  "Mesin",
  "Kelistrikan",
  "Transmisi",
];

export const spareparts: Sparepart[] = [
  // ── Rem & Ban ──
  {
    id: "sp-001",
    name: "Kampas Rem Depan",
    brand: "Honda Genuine",
    price: 45000,
    category: "Rem & Ban",
    description:
      "Kampas rem depan original Honda untuk Beat, Vario, dan Scoopy. Daya cengkeram optimal dan tahan lama.",
    inStock: true,
  },
  {
    id: "sp-002",
    name: "Kampas Rem Belakang",
    brand: "Indopart",
    price: 38000,
    category: "Rem & Ban",
    description:
      "Kampas rem belakang berkualitas tinggi. Kompatibel dengan berbagai tipe motor matic.",
    inStock: true,
  },
  {
    id: "sp-003",
    name: "Ban Tubeless 80/90-14",
    brand: "IRC",
    price: 165000,
    category: "Rem & Ban",
    description:
      "Ban tubeless IRC ukuran 80/90-14 untuk motor matic. Grip kuat di segala kondisi jalan.",
    inStock: true,
  },
  {
    id: "sp-004",
    name: "Ban Tubeless 90/90-14",
    brand: "FDR",
    price: 185000,
    category: "Rem & Ban",
    description:
      "Ban tubeless FDR Sport XR Evo. Desain tapak sporty dengan daya cengkeram di jalan basah.",
    inStock: false,
  },

  // ── Mesin ──
  {
    id: "sp-005",
    name: "Oli Mesin 0.8L",
    brand: "Yamalube",
    price: 35000,
    category: "Mesin",
    description:
      "Oli mesin Yamalube Blue Core untuk motor Yamaha matic. Melindungi mesin dan menjaga performa.",
    inStock: true,
  },
  {
    id: "sp-006",
    name: "Oli Mesin 1L Synthetic",
    brand: "Castrol Power1",
    price: 85000,
    category: "Mesin",
    description:
      "Oli sintetis premium Castrol Power1 Ultimate. Perlindungan mesin maksimal untuk berkendara harian.",
    inStock: true,
  },
  {
    id: "sp-007",
    name: "Filter Udara",
    brand: "Honda Genuine",
    price: 28000,
    category: "Mesin",
    description:
      "Filter udara original Honda. Menjaga kebersihan udara masuk ke mesin untuk pembakaran optimal.",
    inStock: true,
  },
  {
    id: "sp-008",
    name: "Bearing Roda 6301",
    brand: "NTN Japan",
    price: 32000,
    category: "Mesin",
    description:
      "Bearing roda kualitas Jepang. Putaran halus, tahan lama, dan presisi tinggi.",
    inStock: true,
  },

  // ── Kelistrikan ──
  {
    id: "sp-009",
    name: "Busi Standard",
    brand: "NGK",
    price: 18000,
    category: "Kelistrikan",
    description:
      "Busi NGK standard untuk performa mesin yang stabil. Cocok untuk pemakaian harian.",
    inStock: true,
  },
  {
    id: "sp-010",
    name: "Busi Iridium",
    brand: "NGK",
    price: 75000,
    category: "Kelistrikan",
    description:
      "Busi NGK Iridium premium. Pembakaran lebih efisien, akselerasi responsif, dan umur pakai panjang.",
    inStock: true,
  },
  {
    id: "sp-011",
    name: "Aki Motor MF 5Ah",
    brand: "GS Astra",
    price: 195000,
    category: "Kelistrikan",
    description:
      "Aki maintenance-free GS Astra. Daya starter kuat dan bebas perawatan.",
    inStock: true,
  },
  {
    id: "sp-012",
    name: "Lampu LED Depan H4",
    brand: "Osram",
    price: 55000,
    category: "Kelistrikan",
    description:
      "Lampu LED H4 Osram dengan cahaya putih terang. Hemat energi dan umur pakai hingga 5x lebih lama.",
    inStock: false,
  },

  // ── Transmisi ──
  {
    id: "sp-013",
    name: "Rantai Motor Kit",
    brand: "TK Racing",
    price: 180000,
    category: "Transmisi",
    description:
      "Set rantai dan gear TK Racing. Kuat, tahan karat, dan cocok untuk motor bebek dan sport.",
    inStock: true,
  },
  {
    id: "sp-014",
    name: "V-Belt CVT",
    brand: "Dayco",
    price: 95000,
    category: "Transmisi",
    description:
      "V-Belt Dayco untuk motor matic. Akselerasi halus, tahan panas, dan durabilitas tinggi.",
    inStock: true,
  },
  {
    id: "sp-015",
    name: "Roller Set CVT (6pcs)",
    brand: "KVB",
    price: 42000,
    category: "Transmisi",
    description:
      "Set roller CVT isi 6 buah. Mempengaruhi akselerasi dan top speed motor matic kamu.",
    inStock: true,
  },
  {
    id: "sp-016",
    name: "Kabel Gas",
    brand: "Federal Parts",
    price: 25000,
    category: "Transmisi",
    description:
      "Kabel gas berkualitas Federal Parts. Responsif dan tahan lama untuk berbagai tipe motor.",
    inStock: true,
  },
];

/** Format Rupiah */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
