import {
  motorcycles,
  wizardSpareparts,
  type WizardSparepart,
} from "@/data/motorcycles";
import {
  getProductPricingTiers,
  type EffortLevel,
} from "@/lib/productDetails";

export type CatalogSubCategory =
  | "Semua Jenis"
  | "Oli Mesin & Gardan"
  | "Ban Luar"
  | "Ban Dalam"
  | "Kampas & Sistem Rem"
  | "Busi, Aki & Kelistrikan"
  | "CVT, V-Belt & Rantai"
  | "Filter, Mesin & Pendingin"
  | "Suspensi & Kaki-Kaki"
  | "Bodi, Kabel & Aksesoris";

export const CATALOG_SUBCATEGORIES: CatalogSubCategory[] = [
  "Semua Jenis",
  "Oli Mesin & Gardan",
  "Ban Luar",
  "Ban Dalam",
  "Kampas & Sistem Rem",
  "Busi, Aki & Kelistrikan",
  "CVT, V-Belt & Rantai",
  "Filter, Mesin & Pendingin",
  "Suspensi & Kaki-Kaki",
  "Bodi, Kabel & Aksesoris",
];

export interface CatalogSparepart extends WizardSparepart {
  aliases: string[];
  subCategory: Exclude<CatalogSubCategory, "Semua Jenis">;
  realCompatibility: string;
  basePrice: number;
  workshopPercent: number;
  workshopPrice: number;
  takeawayPercent: number;
  takeawayPrice: number;
  installPercent: number;
  installPrice: number;
  effortLevel: EffortLevel;
  effortNote: string;
}

const EXTRA_CATALOG_ITEMS: Array<{
  id: string;
  name: string;
  aliases: string[];
  brand: string;
  price: number;
  category: string;
  subCategory: Exclude<CatalogSubCategory, "Semua Jenis">;
  description: string;
  realCompatibility: string;
  motorcycleIds: string[];
  inStock: boolean;
  rating: number;
  badge?: WizardSparepart["badge"];
  workshopPercent: number;
  takeawayPercent: number;
  installPercent: number;
  effortLevel: EffortLevel;
}> = [
  {
    id: "cat-ban-dalam-14",
    name: "Ban Dalam IRC 70/90 – 80/90 Ring 14",
    aliases: ["Ban Dalem Matic 14", "Karet Ban Dalam Beat/Mio", "Tube 250/275-14"],
    brand: "IRC",
    price: 34000,
    category: "Ban",
    subCategory: "Ban Dalam",
    description:
      "Ban dalam karet butyl tebal anti cepat kempes untuk roda standar matic ring 14.",
    realCompatibility:
      "Honda Beat (Velg Jari-jari/Non-Tubeless), Scoopy Ring 14, Vario 110/125, Yamaha Mio M3/Sporty, Suzuki Nex II",
    motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy", "yamaha-mio", "suzuki-nex-ii"],
    inStock: true,
    rating: 4.8,
    badge: "BEST SELLER",
    workshopPercent: 6,
    takeawayPercent: 16,
    installPercent: 32,
    effortLevel: "Sedang",
  },
  {
    id: "cat-ban-dalam-14-blk",
    name: "Ban Dalam Swallow 90/90 – 100/80 Ring 14",
    aliases: ["Ban Dalem Belakang Matic Lebar", "Tube 300-14"],
    brand: "Swallow",
    price: 38000,
    category: "Ban",
    subCategory: "Ban Dalam",
    description:
      "Ban dalam ukuran agak lebar untuk ban belakang matic agar tidak melar berlebihan.",
    realCompatibility:
      "Honda Vario 125/150, Beat Street, Yamaha Mio Soul/Fino/X-Ride, Suzuki Address",
    motorcycleIds: ["honda-vario-125", "honda-beat", "yamaha-mio", "suzuki-address"],
    inStock: true,
    rating: 4.6,
    badge: "VALUE PICK",
    workshopPercent: 6,
    takeawayPercent: 16,
    installPercent: 34,
    effortLevel: "Sedang",
  },
  {
    id: "cat-ban-dalam-17",
    name: "Ban Dalam IRC 2.50 / 2.75 Ring 17",
    aliases: ["Ban Dalem Motor Bebek 17", "Karet Dalam Supra/Revo/Vixion"],
    brand: "IRC",
    price: 35000,
    category: "Ban",
    subCategory: "Ban Dalam",
    description:
      "Ban dalam standar motor bebek & sport ring 17 dengan pentil kuat berulir kuningan.",
    realCompatibility:
      "Honda Supra X 125, Revo, Karisma, Yamaha Jupiter Z, Vega ZR, Vixion, Suzuki Smash/Satria F150",
    motorcycleIds: ["honda-supra-x", "yamaha-vixion", "suzuki-satria-fu"],
    inStock: true,
    rating: 4.7,
    badge: "BEST SELLER",
    workshopPercent: 5,
    takeawayPercent: 15,
    installPercent: 32,
    effortLevel: "Sedang",
  },
  {
    id: "cat-ban-dalam-trail",
    name: "Ban Dalam Heavy Duty Trail 2.75/3.00-21 & 4.10-18",
    aliases: ["Ban Dalem Tebal KLX / CRF", "Ban Dalem Offroad"],
    brand: "IRC / Swallow HD",
    price: 55000,
    category: "Ban",
    subCategory: "Ban Dalam",
    description:
      "Ban dalam karet ekstra tebal tahan benturan batu & medan tanah off-road.",
    realCompatibility: "Kawasaki KLX 150, D-Tracker, Honda CRF 150L, Yamaha WR 155R",
    motorcycleIds: ["kawa-klx-150", "honda-crf-150l", "yamaha-wr155"],
    inStock: true,
    rating: 4.7,
    workshopPercent: 7,
    takeawayPercent: 18,
    installPercent: 36,
    effortLevel: "Sedang",
  },
  {
    id: "cat-oli-mpx1",
    name: "Oli Mesin MPX1 1L (Motor Bebek & Sport Honda)",
    aliases: ["Oli Bebek AHM Tutup Biru", "Oli Supra/CB/CBR 10W-30"],
    brand: "Honda Genuine",
    price: 46000,
    category: "Oli & Pelumas",
    subCategory: "Oli Mesin & Gardan",
    description:
      "Oli mesin kopling basah resmi Honda untuk menjaga kampas kopling bebas selip & mesin dingin.",
    realCompatibility: "Honda Supra X 125, Revo, Sonic 150R, CB150R Streetfire, CBR 150R, CRF 150L",
    motorcycleIds: ["honda-supra-x", "honda-cb150r", "honda-cbr-150r", "honda-crf-150l"],
    inStock: true,
    rating: 4.8,
    badge: "OEM",
    workshopPercent: 5,
    takeawayPercent: 15,
    installPercent: 20,
    effortLevel: "Ringan",
  },
  {
    id: "cat-minyak-rem",
    name: "Minyak Rem DOT 4 300ml",
    aliases: ["Minyak Cakram", "Cairan Master Rem Atas"],
    brand: "Prestone / Jumbo",
    price: 28000,
    category: "Rem",
    subCategory: "Kampas & Sistem Rem",
    description:
      "Cairan hidrolik rem titik didih tinggi mencegah rem blong/masuk angin pada cakram.",
    realCompatibility: "Semua motor rem cakram: Beat, Vario, PCX, NMAX, Aerox, CBR, R15, Ninja",
    motorcycleIds: ["honda-beat", "honda-vario-125", "honda-pcx-160", "yamaha-nmax", "yamaha-r15", "kawa-ninja-250"],
    inStock: true,
    rating: 4.6,
    workshopPercent: 7,
    takeawayPercent: 17,
    installPercent: 30,
    effortLevel: "Sedang",
  },
];

// Specific real-world Indonesian bengkel aliases & tailored percentages for wizardSpareparts
const ALIAS_BY_ID: Record<
  string,
  { aliases: string[]; subCategory?: CatalogSubCategory; realComp?: string; wPct?: number; tPct?: number; iPct?: number }
> = {
  "ws-001": {
    aliases: ["Oli Matic Yamaha 0.8L", "Oli Mio / Fazzio / Lexi"],
    wPct: 5,
    tPct: 15,
    iPct: 20,
  },
  "ws-002": {
    aliases: ["Oli Matic AHM Tutup Merah", "Oli Beat / Vario / Scoopy"],
    wPct: 5,
    tPct: 15,
    iPct: 20,
  },
  "ws-003": {
    aliases: ["Oli Motor Laki / Sport 1L", "Oli Kopling Basah 10W-40"],
    wPct: 6,
    tPct: 16,
    iPct: 21,
  },
  "ws-004": {
    aliases: ["Oli Gearbox Matic Yamaha", "Oli Gardan Tube Kecil"],
    wPct: 5,
    tPct: 15,
    iPct: 20,
  },
  "ws-049": {
    aliases: ["Oli Shell Biru 1L", "Oli Semi Sintetik Sport"],
    wPct: 6,
    tPct: 16,
    iPct: 21,
  },
  "ws-050": {
    aliases: ["Oli Motul Hijau / Technosynthese", "Oli Racing Harian 1L"],
    wPct: 8,
    tPct: 18,
    iPct: 22,
  },
  "ws-051": {
    aliases: ["Oli Gardan AHM 120ml", "Oli Gearbox Beat Vario"],
    wPct: 5,
    tPct: 15,
    iPct: 20,
  },
  "ws-005": {
    aliases: ["Dispad Depan Honda", "Batu Rem Cakram Beat/Vario"],
    wPct: 7,
    tPct: 17,
    iPct: 28,
  },
  "ws-006": {
    aliases: ["Dispad Depan Yamaha", "Kampas Cakram NMAX/R15"],
    wPct: 7,
    tPct: 17,
    iPct: 28,
  },
  "ws-007": {
    aliases: ["Kampas Rem Tromol Belakang", "Sepatu Rem Matic"],
    wPct: 7,
    tPct: 18,
    iPct: 33,
  },
  "ws-009": {
    aliases: ["Ban Luar Matic Depan Ring 14", "Ban Tubeless Kecil"],
    wPct: 9,
    tPct: 19,
    iPct: 30,
  },
  "ws-010": {
    aliases: ["Ban Luar Matic Belakang Ring 14", "Ban Sporty Vario/Aerox"],
    wPct: 9,
    tPct: 19,
    iPct: 31,
  },
  "ws-011": {
    aliases: ["Ban Big Matic NMAX/PCX", "Ban Belakang Lebar Ring 14"],
    wPct: 10,
    tPct: 20,
    iPct: 32,
  },
  "ws-014": {
    aliases: ["Busi Standar Matic Beat/Vario", "Pemantik Api Mesin"],
    wPct: 6,
    tPct: 16,
    iPct: 22,
  },
  "ws-015": {
    aliases: ["Busi Iridium Jarum Tipis", "Busi Tarikan Enteng"],
    wPct: 8,
    tPct: 18,
    iPct: 23,
  },
  "ws-027": {
    aliases: ["Accu Kering GTZ5S / 5Ah", "Aki Beat / Mio / Vario 125"],
    wPct: 9,
    tPct: 19,
    iPct: 22,
  },
  "ws-028": {
    aliases: ["Accu Kering 7Ah / GTZ7V", "Aki NMAX / Vario 160 / PCX"],
    wPct: 9,
    tPct: 20,
    iPct: 23,
  },
  "ws-020": {
    aliases: ["Vanbelt / Tali Kipas CVT", "Sabuk Karet Matic Honda"],
    wPct: 10,
    tPct: 20,
    iPct: 35,
  },
  "ws-021": {
    aliases: ["Vanbelt Racing / Heavy Duty", "Sabuk CVT NMAX / PCX / Vario 160"],
    wPct: 10,
    tPct: 20,
    iPct: 36,
  },
  "ws-022": {
    aliases: ["Pelor CVT 8gr", "Batu Roller Matic Honda"],
    wPct: 8,
    tPct: 18,
    iPct: 35,
  },
  "ws-023": {
    aliases: ["Pelor Racing 10gr", "Roller CVT NMAX/Aerox/Vario"],
    wPct: 9,
    tPct: 19,
    iPct: 35,
  },
  "ws-024": {
    aliases: ["Gir Paket / Gear Set + Rantai 428H", "Rantai Roda Tebal"],
    wPct: 10,
    tPct: 20,
    iPct: 42,
  },
  "ws-031": {
    aliases: ["Laker Roda 6301", "Laher Velg Depan/Belakang Matic"],
    wPct: 8,
    tPct: 18,
    iPct: 45,
  },
  "ws-045": {
    aliases: ["Sil Sok Depan Sepasang", "Karet Seal As Shock Bocor"],
    wPct: 9,
    tPct: 19,
    iPct: 50,
  },
  "ws-057": {
    aliases: ["Seher Kit 0.50", "Blok Seher / Seker + Ring Piston"],
    wPct: 10,
    tPct: 20,
    iPct: 55,
  },
};

function resolveMotorcycleNames(ids: string[]): string {
  const names = ids
    .map((id) => motorcycles.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))
    .map((m) => `${m.brand} ${m.name}`);
  if (names.length === 0) return "Berbagai tipe motor harian (Honda, Yamaha, Suzuki)";
  if (names.length <= 4) return names.join(", ");
  return `${names.slice(0, 4).join(", ")} + ${names.length - 4} motor lainnya`;
}

export function getCompleteCatalog(): CatalogSparepart[] {
  const enrichedWizard: CatalogSparepart[] = wizardSpareparts.map((ws) => {
    const custom = ALIAS_BY_ID[ws.id];
    const pricing = getProductPricingTiers({
      name: ws.name,
      price: ws.price,
      category: ws.category,
      aliases: custom?.aliases,
      workshopPercent: custom?.wPct,
      takeawayPercent: custom?.tPct,
      installPercent: custom?.iPct,
    });

    return {
      ...ws,
      aliases: pricing.aliases,
      subCategory: (custom?.subCategory || pricing.subCategory) as CatalogSparepart["subCategory"],
      realCompatibility: custom?.realComp || resolveMotorcycleNames(ws.motorcycleIds),
      basePrice: pricing.basePrice,
      workshopPercent: pricing.workshopPercent,
      workshopPrice: pricing.workshopPrice,
      takeawayPercent: pricing.takeawayPercent,
      takeawayPrice: pricing.takeawayPrice,
      installPercent: pricing.installPercent,
      installPrice: pricing.installPrice,
      effortLevel: pricing.effortLevel,
      effortNote: pricing.effortNote,
    };
  });

  const enrichedExtra: CatalogSparepart[] = EXTRA_CATALOG_ITEMS.map((item) => {
    const pricing = getProductPricingTiers({
      name: item.name,
      price: item.price,
      category: item.category,
      subCategory: item.subCategory,
      aliases: item.aliases,
      workshopPercent: item.workshopPercent,
      takeawayPercent: item.takeawayPercent,
      installPercent: item.installPercent,
      effortLevel: item.effortLevel,
    });

    return {
      id: item.id,
      name: item.name,
      brand: item.brand,
      price: item.price,
      category: item.category,
      description: item.description,
      inStock: item.inStock,
      motorcycleIds: item.motorcycleIds,
      rating: item.rating,
      badge: item.badge,
      aliases: item.aliases,
      subCategory: item.subCategory,
      realCompatibility: item.realCompatibility,
      basePrice: pricing.basePrice,
      workshopPercent: pricing.workshopPercent,
      workshopPrice: pricing.workshopPrice,
      takeawayPercent: pricing.takeawayPercent,
      takeawayPrice: pricing.takeawayPrice,
      installPercent: pricing.installPercent,
      installPrice: pricing.installPrice,
      effortLevel: pricing.effortLevel,
      effortNote: pricing.effortNote,
    };
  });

  return [...enrichedExtra, ...enrichedWizard];
}
