/* ═══════════════════════════════════════════════════════
   MOTORCYCLE & SPAREPART WIZARD DATA
   Complete data model for the interactive sparepart wizard
   ═══════════════════════════════════════════════════════ */

/* ─── Types ───────────────────────────────── */
export type Brand = "Honda" | "Yamaha" | "Suzuki" | "Kawasaki" | "Vespa";
export type Transmission = "Matic" | "Manual";

export interface BrandInfo {
  name: Brand;
  tagline: string;
  color: string;
  fallbackLetter: string;
}

export interface Motorcycle {
  id: string;
  name: string;
  brand: Brand;
  transmission: Transmission;
  cc: number;
  year: string;
  tagline: string;
  imageUrl?: string;
}

export type SparepartBadge = "OEM" | "BEST SELLER" | "RECOMMENDED" | "VALUE PICK" | "NEW" | "PROMO";

export interface WizardSparepart {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: string;
  description: string;
  inStock: boolean;
  motorcycleIds: string[]; // links to motorcycle.id
  rating: number;         // 1-5 stars
  badge?: SparepartBadge;
  imageUrl?: string;
}

/* ─── Brand Metadata ──────────────────────── */
export const brands: BrandInfo[] = [
  { name: "Honda",    tagline: "One Heart",                  color: "#CC0000", fallbackLetter: "H" },
  { name: "Yamaha",   tagline: "Semakin di Depan",           color: "#0046AD", fallbackLetter: "Y" },
  { name: "Suzuki",   tagline: "Way of Life",                color: "#003DA5", fallbackLetter: "S" },
  { name: "Kawasaki", tagline: "Let the Good Times Roll",    color: "#009A44", fallbackLetter: "K" },
  { name: "Vespa",    tagline: "Dolce Vita",                 color: "#006A4E", fallbackLetter: "V" },
];

/* ─── Motorcycle Database ─────────────────── */
export const motorcycles: Motorcycle[] = [
  // ── Honda Matic ──
  { id: "honda-beat",      name: "Beat",             brand: "Honda",    transmission: "Matic",  cc: 110, year: "2024", tagline: "Motor matic terlaris Indonesia", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/beat-2024-red.png" },
  { id: "honda-vario-125", name: "Vario 125",        brand: "Honda",    transmission: "Matic",  cc: 125, year: "2024", tagline: "Matic premium dengan eSP+", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/vario-125-2024.png" },
  { id: "honda-vario-160", name: "Vario 160",        brand: "Honda",    transmission: "Matic",  cc: 160, year: "2024", tagline: "Performa tinggi, desain sporty", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/vario-160-2024.png" },
  { id: "honda-scoopy",    name: "Scoopy",           brand: "Honda",    transmission: "Matic",  cc: 110, year: "2024", tagline: "Stylish dan fashionable", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/scoopy-2024.png" },
  { id: "honda-pcx-160",   name: "PCX 160",          brand: "Honda",    transmission: "Matic",  cc: 160, year: "2024", tagline: "Premium matic flagship", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/pcx-160-2024.png" },
  { id: "honda-adv-160",   name: "ADV 160",          brand: "Honda",    transmission: "Matic",  cc: 160, year: "2024", tagline: "Adventure matic tangguh", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/adv-160-2024.png" },
  { id: "honda-stylo-160",   name: "Stylo 160",      brand: "Honda",    transmission: "Matic",  cc: 160, year: "2024", tagline: "Neo-retro matic stylish", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/stylo-160-2024.png" },
  // ── Honda Manual ──
  { id: "honda-cbr-150r",  name: "CBR 150R",         brand: "Honda",    transmission: "Manual", cc: 150, year: "2024", tagline: "Sport fairing bertenaga", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/cbr150r-2024.png" },
  { id: "honda-cb150r",    name: "CB150R Streetfire", brand: "Honda",    transmission: "Manual", cc: 150, year: "2024", tagline: "Naked sport jalanan", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/cb150r-2024.png" },
  { id: "honda-supra-x",   name: "Supra X 125",      brand: "Honda",    transmission: "Manual", cc: 125, year: "2024", tagline: "Bebek irit dan tangguh", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/supra-x-125-2024.png" },
  { id: "honda-crf-150l",  name: "CRF 150L",         brand: "Honda",    transmission: "Manual", cc: 150, year: "2024", tagline: "Trail adventure sejati", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/crf-150l-2024.png" },
  { id: "honda-cb150x",    name: "CB150X",            brand: "Honda",    transmission: "Manual", cc: 150, year: "2024", tagline: "Adventure touring fleksibel", imageUrl: "https://cdn.honda-indonesia.com/uploads/images/models/colors/cb150x-2024.png" },

  // ── Yamaha Matic ──
  { id: "yamaha-nmax",    name: "NMAX 155",    brand: "Yamaha", transmission: "Matic",  cc: 155, year: "2024", tagline: "MAX Series premium scooter", imageUrl: "https://yamaha-motor.co.id/uploads/product/nmax-155-2024.png" },
  { id: "yamaha-aerox",   name: "Aerox 155",   brand: "Yamaha", transmission: "Matic",  cc: 155, year: "2024", tagline: "Sporty matic bertenaga", imageUrl: "https://yamaha-motor.co.id/uploads/product/aerox-155-2024.png" },
  { id: "yamaha-mio",     name: "Mio M3",      brand: "Yamaha", transmission: "Matic",  cc: 125, year: "2024", tagline: "Matic entry level terpercaya", imageUrl: "https://yamaha-motor.co.id/uploads/product/mio-m3-2024.png" },
  { id: "yamaha-fazzio",  name: "Fazzio",      brand: "Yamaha", transmission: "Matic",  cc: 125, year: "2024", tagline: "Retro modern hybrid", imageUrl: "https://yamaha-motor.co.id/uploads/product/fazzio-2024.png" },
  { id: "yamaha-xmax",    name: "XMAX 250",    brand: "Yamaha", transmission: "Matic",  cc: 250, year: "2024", tagline: "Big scooter kelas premium", imageUrl: "https://yamaha-motor.co.id/uploads/product/xmax-250-2024.png" },
  { id: "yamaha-lexi",    name: "Lexi 125",    brand: "Yamaha", transmission: "Matic",  cc: 125, year: "2024", tagline: "Matic trendy dan lincah", imageUrl: "https://yamaha-motor.co.id/uploads/product/lexi-125-2024.png" },
  { id: "yamaha-freego",  name: "FreeGo 125",  brand: "Yamaha", transmission: "Matic",  cc: 125, year: "2024", tagline: "Matic fungsional keluarga", imageUrl: "https://yamaha-motor.co.id/uploads/product/freego-125-2024.png" },
  { id: "yamaha-grand-filano", name: "Grand Filano", brand: "Yamaha", transmission: "Matic", cc: 125, year: "2024", tagline: "Classy retro scooter", imageUrl: "https://yamaha-motor.co.id/uploads/product/grand-filano-2024.png" },
  // ── Yamaha Manual ──
  { id: "yamaha-r15",     name: "R15 V4",      brand: "Yamaha", transmission: "Manual", cc: 155, year: "2024", tagline: "Sport fairing VVA bertenaga", imageUrl: "https://yamaha-motor.co.id/uploads/product/r15-v4-2024.png" },
  { id: "yamaha-mt15",    name: "MT-15",        brand: "Yamaha", transmission: "Manual", cc: 155, year: "2024", tagline: "Dark side of Japan", imageUrl: "https://yamaha-motor.co.id/uploads/product/mt-15-2024.png" },
  { id: "yamaha-vixion",  name: "Vixion R",    brand: "Yamaha", transmission: "Manual", cc: 155, year: "2024", tagline: "Naked sport legendaris", imageUrl: "https://yamaha-motor.co.id/uploads/product/vixion-r-2024.png" },
  { id: "yamaha-xsr155",  name: "XSR 155",     brand: "Yamaha", transmission: "Manual", cc: 155, year: "2024", tagline: "Neo-retro sport heritage", imageUrl: "https://yamaha-motor.co.id/uploads/product/xsr-155-2024.png" },
  { id: "yamaha-wr155",   name: "WR 155R",     brand: "Yamaha", transmission: "Manual", cc: 155, year: "2024", tagline: "Trail adventure dual purpose", imageUrl: "https://yamaha-motor.co.id/uploads/product/wr-155r-2024.png" },

  // ── Suzuki Matic ──
  { id: "suzuki-nex-ii",   name: "NEX II",          brand: "Suzuki", transmission: "Matic",  cc: 115, year: "2024", tagline: "Matic ringan dan lincah", imageUrl: "https://suzuki.co.id/uploads/product/nex-ii-2024.png" },
  { id: "suzuki-address",  name: "Address FI",      brand: "Suzuki", transmission: "Matic",  cc: 113, year: "2024", tagline: "Matic efisien berteknologi", imageUrl: "https://suzuki.co.id/uploads/product/address-fi-2024.png" },
  { id: "suzuki-burgman",  name: "Burgman Street",  brand: "Suzuki", transmission: "Matic",  cc: 125, year: "2024", tagline: "Elegant urban scooter", imageUrl: "https://suzuki.co.id/uploads/product/burgman-street-2024.png" },
  { id: "suzuki-avenis",   name: "Avenis 125",      brand: "Suzuki", transmission: "Matic",  cc: 125, year: "2024", tagline: "Sporty matic modern", imageUrl: "https://suzuki.co.id/uploads/product/avenis-125-2024.png" },
  // ── Suzuki Manual ──
  { id: "suzuki-gsx-r150",  name: "GSX-R150",       brand: "Suzuki", transmission: "Manual", cc: 150, year: "2024", tagline: "Full fairing track-ready", imageUrl: "https://suzuki.co.id/uploads/product/gsx-r150-2024.png" },
  { id: "suzuki-gsx-s150",  name: "GSX-S150",       brand: "Suzuki", transmission: "Manual", cc: 150, year: "2024", tagline: "Naked sport agresif", imageUrl: "https://suzuki.co.id/uploads/product/gsx-s150-2024.png" },
  { id: "suzuki-satria-fu", name: "Satria F150 FI",  brand: "Suzuki", transmission: "Manual", cc: 150, year: "2024", tagline: "Bebek sport ikonik", imageUrl: "https://suzuki.co.id/uploads/product/satria-f150-2024.png" },

  // ── Kawasaki Manual ──
  { id: "kawa-ninja-250", name: "Ninja 250",   brand: "Kawasaki", transmission: "Manual", cc: 250, year: "2024", tagline: "Sportbike parallel-twin", imageUrl: "https://kawasaki.co.id/uploads/product/ninja-250-2024.png" },
  { id: "kawa-ninja-150", name: "Ninja R/SS",  brand: "Kawasaki", transmission: "Manual", cc: 150, year: "2024", tagline: "Legenda 2-tak Kawasaki", imageUrl: "https://kawasaki.co.id/uploads/product/ninja-rr-2024.png" },
  { id: "kawa-z250",      name: "Z250",        brand: "Kawasaki", transmission: "Manual", cc: 250, year: "2024", tagline: "Naked sport agresif", imageUrl: "https://kawasaki.co.id/uploads/product/z250-2024.png" },
  { id: "kawa-klx-150",   name: "KLX 150",     brand: "Kawasaki", transmission: "Manual", cc: 150, year: "2024", tagline: "Trail adventure tangguh", imageUrl: "https://kawasaki.co.id/uploads/product/klx-150-2024.png" },
  { id: "kawa-w175",      name: "W175",        brand: "Kawasaki", transmission: "Manual", cc: 175, year: "2024", tagline: "Retro modern klasik", imageUrl: "https://kawasaki.co.id/uploads/product/w175-2024.png" },
  { id: "kawa-ninja-zx25r", name: "Ninja ZX-25R", brand: "Kawasaki", transmission: "Manual", cc: 250, year: "2024", tagline: "4-silinder 250cc terkencang", imageUrl: "https://kawasaki.co.id/uploads/product/ninja-zx25r-2024.png" },
  // ── Kawasaki Matic ──
  { id: "kawa-j125",      name: "J125",        brand: "Kawasaki", transmission: "Matic",  cc: 125, year: "2024", tagline: "Matic sporty Kawasaki", imageUrl: "https://kawasaki.co.id/uploads/product/j125-2024.png" },

  // ── Vespa Matic ──
  { id: "vespa-sprint",     name: "Sprint 150",     brand: "Vespa", transmission: "Matic", cc: 150, year: "2024", tagline: "Sporty Italian style", imageUrl: "https://vespa.co.id/uploads/product/sprint-150-2024.png" },
  { id: "vespa-primavera",  name: "Primavera 150",  brand: "Vespa", transmission: "Matic", cc: 150, year: "2024", tagline: "Elegan klasik Italia", imageUrl: "https://vespa.co.id/uploads/product/primavera-150-2024.png" },
  { id: "vespa-lx",         name: "LX 125",         brand: "Vespa", transmission: "Matic", cc: 125, year: "2024", tagline: "Gaya hidup premium", imageUrl: "https://vespa.co.id/uploads/product/lx-125-2024.png" },
  { id: "vespa-gts",        name: "GTS 300",        brand: "Vespa", transmission: "Matic", cc: 300, year: "2024", tagline: "Grand Touring flagship", imageUrl: "https://vespa.co.id/uploads/product/gts-300-2024.png" },
  { id: "vespa-s150",       name: "S 150",           brand: "Vespa", transmission: "Matic", cc: 150, year: "2024", tagline: "Sporty urban attitude", imageUrl: "https://vespa.co.id/uploads/product/s-150-2024.png" },
];

/* ─── Get motorcycles by brand & transmission ─ */
export function getMotorcycles(brand: Brand, transmission: Transmission): Motorcycle[] {
  return motorcycles.filter(m => m.brand === brand && m.transmission === transmission);
}

/* ─── Category icon mapping helper ─── */
export const categoryIcons: Record<string, string> = {
  "Oli & Pelumas": "💧",
  "Rem": "🛑",
  "Ban": "⭕",
  "Kelistrikan": "⚡",
  "Mesin": "⚙️",
  "Transmisi": "🔧",
  "Body & Eksterior": "🏍️",
  "Suspensi": "🔩",
};

/* ─── Sparepart Database (linked to motorcycles) ─── */
export const wizardSpareparts: WizardSparepart[] = [
  // ══════════════════════════════
  //  OLI & PELUMAS
  // ══════════════════════════════
  { id: "ws-001", name: "Oli Mesin Yamalube Blue Core 0.8L", brand: "Yamalube", price: 35000, category: "Oli & Pelumas", description: "Oli mesin matic Yamaha untuk perlindungan optimal Blue Core engine.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-aerox", "yamaha-mio", "yamaha-fazzio", "yamaha-xmax", "yamaha-lexi", "yamaha-freego", "yamaha-grand-filano"], rating: 4.8, badge: "BEST SELLER", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/3/11/yamalube-bluecore.jpg" },
  { id: "ws-002", name: "Oli Mesin MPX2 0.8L", brand: "Honda Genuine", price: 38000, category: "Oli & Pelumas", description: "Oli matic Honda MPX2 untuk mesin eSP+. Perlindungan mesin harian.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "honda-pcx-160", "honda-adv-160", "honda-stylo-160"], rating: 4.7, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/6/8/mpx2-honda.jpg" },
  { id: "ws-003", name: "Oli Mesin Castrol Power1 1L", brand: "Castrol", price: 85000, category: "Oli & Pelumas", description: "Oli sintetis premium untuk motor sport manual. Perlindungan mesin maksimal.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-cb150x", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-wr155", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250", "kawa-ninja-zx25r"], rating: 4.9, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/8/19/castrol-power1.jpg" },
  { id: "ws-004", name: "Oli Gardan Yamalube 100ml", brand: "Yamalube", price: 22000, category: "Oli & Pelumas", description: "Oli gardan khusus matic Yamaha. Transmisi halus dan awet.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-aerox", "yamaha-mio", "yamaha-fazzio", "yamaha-xmax", "yamaha-lexi", "yamaha-freego", "yamaha-grand-filano"], rating: 4.6, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/4/20/yamalube-gardan.jpg" },
  { id: "ws-049", name: "Oli Mesin Shell Advance AX7 1L", brand: "Shell", price: 92000, category: "Oli & Pelumas", description: "Oli semi-sintetis Shell Advance untuk motor sport. Teknologi PurePlus.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155", "suzuki-gsx-r150", "kawa-ninja-250", "kawa-z250"], rating: 4.7, badge: "NEW", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/5/12/shell-advance-ax7.jpg" },
  { id: "ws-050", name: "Oli Mesin Motul 5100 4T 1L", brand: "Motul", price: 115000, category: "Oli & Pelumas", description: "Oli technosynthese Motul untuk motor performa tinggi. Perlindungan gear box.", inStock: true, motorcycleIds: ["honda-cbr-150r", "yamaha-r15", "suzuki-gsx-r150", "kawa-ninja-250", "kawa-ninja-zx25r", "kawa-z250"], rating: 4.9, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/1/15/motul-5100.jpg" },
  { id: "ws-051", name: "Oli Gardan Honda 120ml", brand: "Honda Genuine", price: 18000, category: "Oli & Pelumas", description: "Oli gardan original Honda untuk matic. Menjaga umur final gear.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "honda-pcx-160", "honda-adv-160", "honda-stylo-160"], rating: 4.5, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/9/15/oli-gardan-honda.jpg" },

  // ══════════════════════════════
  //  KAMPAS REM
  // ══════════════════════════════
  { id: "ws-005", name: "Kampas Rem Depan Original", brand: "Honda Genuine", price: 45000, category: "Rem", description: "Kampas rem depan OEM Honda. Daya cengkeram optimal dan tahan lama.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "honda-pcx-160", "honda-adv-160", "honda-stylo-160"], rating: 4.8, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/3/10/kampas-rem-honda.jpg" },
  { id: "ws-006", name: "Kampas Rem Depan Disc", brand: "Yamaha Genuine", price: 48000, category: "Rem", description: "Disc brake pad original Yamaha. Pengereman presisi di segala kondisi.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-aerox", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155", "yamaha-wr155"], rating: 4.7, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/7/22/kampas-rem-yamaha.jpg" },
  { id: "ws-007", name: "Kampas Rem Belakang Tromol", brand: "Indopart", price: 32000, category: "Rem", description: "Kampas rem tromol belakang berkualitas. Cocok untuk berbagai motor matic.", inStock: true, motorcycleIds: ["honda-beat", "honda-scoopy", "yamaha-mio", "yamaha-fazzio", "yamaha-lexi", "yamaha-freego", "yamaha-grand-filano", "suzuki-nex-ii", "suzuki-address"], rating: 4.3, badge: "VALUE PICK", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/11/5/kampas-rem-tromol.jpg" },
  { id: "ws-008", name: "Kampas Rem Racing", brand: "Vesrah", price: 75000, category: "Rem", description: "Kampas rem aftermarket kualitas Jepang. Daya cengkeram tinggi untuk riding agresif.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250", "kawa-ninja-zx25r"], rating: 4.9, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/4/17/vesrah-brake-pad.jpg" },
  { id: "ws-052", name: "Kampas Rem Depan Nissin", brand: "Nissin", price: 65000, category: "Rem", description: "Kampas rem Nissin aftermarket premium. Pengereman stabil di suhu tinggi.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-cb150x", "yamaha-r15", "yamaha-mt15", "suzuki-gsx-r150", "kawa-ninja-250"], rating: 4.7, badge: "NEW", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/8/3/nissin-brake-pad.jpg" },

  // ══════════════════════════════
  //  BAN
  // ══════════════════════════════
  { id: "ws-009", name: "Ban Tubeless 80/90-14", brand: "IRC", price: 165000, category: "Ban", description: "Ban tubeless IRC ukuran standar matic. Grip kuat di segala kondisi jalan.", inStock: true, motorcycleIds: ["honda-beat", "honda-scoopy", "yamaha-mio", "yamaha-fazzio", "yamaha-lexi", "yamaha-freego", "yamaha-grand-filano", "suzuki-nex-ii", "suzuki-address"], rating: 4.5, badge: "BEST SELLER", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/6/15/irc-tubeless-80-90.jpg" },
  { id: "ws-010", name: "Ban Tubeless 90/80-14", brand: "FDR Sport XR Evo", price: 195000, category: "Ban", description: "Ban tubeless sport untuk matic premium. Tapak sporty, grip basah optimal.", inStock: true, motorcycleIds: ["honda-vario-125", "honda-vario-160", "yamaha-aerox"], rating: 4.6, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/9/20/fdr-sport-xr-evo.jpg" },
  { id: "ws-011", name: "Ban Tubeless 110/80-14", brand: "Michelin Pilot Street", price: 320000, category: "Ban", description: "Ban premium Michelin untuk big matic. Performa dan durabilitas terbaik.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-xmax", "honda-pcx-160", "honda-adv-160"], rating: 4.9, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/2/28/michelin-pilot-street.jpg" },
  { id: "ws-012", name: "Ban Tubeless 100/80-17", brand: "IRC Road Winner", price: 275000, category: "Ban", description: "Ban sport ukuran 17 inch. Cocok untuk motor sport dan naked.", inStock: false, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-cb150x", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250", "kawa-ninja-zx25r"], rating: 4.4, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/4/11/irc-road-winner.jpg" },
  { id: "ws-013", name: "Ban Dual Purpose 2.75-21", brand: "IRC GP-22", price: 210000, category: "Ban", description: "Ban trail depan off-road/on-road. Cocok untuk adventure riding.", inStock: true, motorcycleIds: ["honda-crf-150l", "kawa-klx-150", "yamaha-wr155"], rating: 4.5, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/12/8/irc-gp22-trail.jpg" },
  { id: "ws-053", name: "Ban Corsa Platinum R46 90/80-17", brand: "Corsa", price: 230000, category: "Ban", description: "Ban sport Corsa compound lunak. Grip cornering superior di aspal kering.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "suzuki-gsx-r150", "kawa-ninja-250"], rating: 4.6, badge: "NEW", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/5/10/corsa-platinum-r46.jpg" },
  { id: "ws-054", name: "Ban Battlax BT39 110/70-17", brand: "Bridgestone", price: 385000, category: "Ban", description: "Ban sport premium Bridgestone. Handling presisi dan stabilitas tinggi.", inStock: true, motorcycleIds: ["honda-cbr-150r", "yamaha-r15", "suzuki-gsx-r150", "kawa-ninja-250", "kawa-ninja-zx25r"], rating: 4.8, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/11/3/bridgestone-bt39.jpg" },

  // ══════════════════════════════
  //  KELISTRIKAN (Busi, Aki, Lampu)
  // ══════════════════════════════
  { id: "ws-014", name: "Busi Standard CPR8EA-9", brand: "NGK", price: 18000, category: "Kelistrikan", description: "Busi standar NGK untuk motor matic Honda. Performa mesin stabil.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy"], rating: 4.4, badge: "VALUE PICK", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/7/14/ngk-cpr8ea9.jpg" },
  { id: "ws-015", name: "Busi Iridium CR8EIX", brand: "NGK", price: 78000, category: "Kelistrikan", description: "Busi Iridium NGK premium. Pembakaran efisien, akselerasi responsif.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-adv-160", "honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "yamaha-vixion"], rating: 4.8, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/2/8/ngk-iridium-cr8eix.jpg" },
  { id: "ws-016", name: "Busi Racing Iridium", brand: "Denso", price: 85000, category: "Kelistrikan", description: "Busi Denso Iridium Racing. Performa tinggi untuk motor sport.", inStock: true, motorcycleIds: ["yamaha-r15", "yamaha-mt15", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250", "kawa-ninja-zx25r"], rating: 4.7, badge: "NEW", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/3/25/denso-iridium-racing.jpg" },
  { id: "ws-027", name: "Aki Motor MF 5Ah", brand: "GS Astra", price: 195000, category: "Kelistrikan", description: "Aki maintenance-free GS Astra. Daya starter kuat dan bebas perawatan.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy", "yamaha-mio", "yamaha-fazzio", "yamaha-lexi", "yamaha-freego", "yamaha-grand-filano", "suzuki-nex-ii", "suzuki-address", "suzuki-avenis"], rating: 4.6, badge: "BEST SELLER", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/10/28/gs-astra-mf-5ah.jpg" },
  { id: "ws-028", name: "Aki Motor MF 7Ah", brand: "Yuasa", price: 285000, category: "Kelistrikan", description: "Aki Yuasa 7Ah untuk motor 150cc+. Daya tinggi dan tahan lama.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-adv-160", "honda-cbr-150r", "honda-cb150r", "yamaha-nmax", "yamaha-aerox", "yamaha-r15", "yamaha-mt15", "suzuki-gsx-r150", "kawa-ninja-250"], rating: 4.8, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/1/20/yuasa-mf-7ah.jpg" },
  { id: "ws-029", name: "Lampu LED Depan H4 DC", brand: "Osram", price: 55000, category: "Kelistrikan", description: "Lampu LED H4 Osram putih terang. Hemat energi, umur pakai 5x lebih lama.", inStock: true, motorcycleIds: ["honda-supra-x", "yamaha-vixion", "suzuki-satria-fu", "kawa-w175"], rating: 4.5, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/8/5/osram-led-h4.jpg" },
  { id: "ws-030", name: "Lampu LED Projector", brand: "Autovision", price: 125000, category: "Kelistrikan", description: "Lampu LED projector aftermarket. Pencahayaan fokus dan modern.", inStock: false, motorcycleIds: ["honda-cbr-150r", "yamaha-r15", "suzuki-gsx-r150", "kawa-ninja-250"], rating: 4.3, badge: "NEW", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/6/12/autovision-led-projector.jpg" },
  { id: "ws-055", name: "Lampu LED Motor H6 AC/DC", brand: "Philips", price: 95000, category: "Kelistrikan", description: "Lampu LED Philips UltinonDrive. Cahaya putih terang 6000K, plug & play.", inStock: true, motorcycleIds: ["honda-beat", "honda-scoopy", "honda-vario-125", "yamaha-mio", "yamaha-fazzio", "suzuki-nex-ii", "suzuki-address"], rating: 4.7, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/9/18/philips-led-h6.jpg" },
  { id: "ws-056", name: "Relay Starter Original", brand: "Honda Genuine", price: 65000, category: "Kelistrikan", description: "Relay starter OEM Honda. Menjamin starter elektrik bekerja sempurna.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "honda-pcx-160", "honda-adv-160"], rating: 4.4, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/5/9/relay-starter-honda.jpg" },

  // ══════════════════════════════
  //  MESIN (Filter, Bearing, Seal)
  // ══════════════════════════════
  { id: "ws-017", name: "Filter Udara Original", brand: "Honda Genuine", price: 28000, category: "Mesin", description: "Filter udara OEM Honda. Menjaga kebersihan udara masuk ke mesin.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "honda-pcx-160", "honda-adv-160", "honda-stylo-160"], rating: 4.6, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/8/22/filter-udara-honda.jpg" },
  { id: "ws-018", name: "Filter Udara Original", brand: "Yamaha Genuine", price: 30000, category: "Mesin", description: "Filter udara OEM Yamaha. Filtrasi optimal untuk performa mesin.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-aerox", "yamaha-mio", "yamaha-fazzio", "yamaha-lexi", "yamaha-freego", "yamaha-grand-filano", "yamaha-r15", "yamaha-mt15"], rating: 4.5, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/3/17/filter-udara-yamaha.jpg" },
  { id: "ws-019", name: "Filter Oli", brand: "Honda Genuine", price: 15000, category: "Mesin", description: "Saringan oli mesin Honda. Menjaga kebersihan oli dan umur mesin.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-crf-150l", "honda-cb150x"], rating: 4.3, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/6/30/filter-oli-honda.jpg" },
  { id: "ws-031", name: "Bearing Roda 6301 ZZ", brand: "NTN Japan", price: 32000, category: "Mesin", description: "Bearing roda kualitas Jepang. Putaran halus, tahan lama, presisi tinggi.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy", "yamaha-mio", "yamaha-fazzio", "yamaha-lexi", "yamaha-freego", "yamaha-grand-filano", "suzuki-nex-ii"], rating: 4.5, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/5/15/ntn-bearing-6301.jpg" },
  { id: "ws-032", name: "Bearing Roda 6302 ZZ", brand: "SKF", price: 45000, category: "Mesin", description: "Bearing premium SKF untuk motor 150cc+. Grade industri, ultra presisi.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-adv-160", "honda-cbr-150r", "yamaha-nmax", "yamaha-aerox", "yamaha-r15", "suzuki-gsx-r150", "kawa-ninja-250"], rating: 4.7, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/7/8/skf-bearing-6302.jpg" },
  { id: "ws-045", name: "Seal Shock Depan (Set)", brand: "NOK Japan", price: 35000, category: "Mesin", description: "Seal shock depan original NOK Jepang. Mencegah kebocoran oli shock.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-cb150x", "yamaha-r15", "yamaha-mt15", "yamaha-wr155", "suzuki-gsx-r150", "kawa-ninja-250", "kawa-z250", "kawa-ninja-zx25r"], rating: 4.6, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/1/10/nok-seal-shock.jpg" },
  { id: "ws-048", name: "Water Pump Seal", brand: "Honda Genuine", price: 18000, category: "Mesin", description: "Seal water pump original Honda. Mencegah kebocoran coolant mesin.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-adv-160", "honda-cbr-150r"], rating: 4.3, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/11/22/water-pump-seal-honda.jpg" },
  { id: "ws-042", name: "Filter Udara KLX/CRF", brand: "Twin Air", price: 95000, category: "Mesin", description: "Filter udara foam racing Twin Air. Filtrasi superior untuk trail.", inStock: true, motorcycleIds: ["kawa-klx-150", "honda-crf-150l", "yamaha-wr155"], rating: 4.7, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/10/5/twin-air-filter.jpg" },
  { id: "ws-057", name: "Piston Kit Original 0.50", brand: "Honda Genuine", price: 185000, category: "Mesin", description: "Piston kit oversize 0.50mm Honda. Kembalikan kompresi mesin optimal.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy"], rating: 4.5, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/4/8/piston-kit-honda.jpg" },
  { id: "ws-058", name: "Radiator Coolant 1L", brand: "Prestone", price: 45000, category: "Mesin", description: "Cairan pendingin radiator Prestone. Mencegah overheat pada motor liquid-cooled.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-adv-160", "honda-cbr-150r", "yamaha-nmax", "yamaha-aerox", "yamaha-r15", "kawa-ninja-250", "kawa-ninja-zx25r"], rating: 4.6, badge: "BEST SELLER", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/9/28/prestone-coolant.jpg" },

  // ══════════════════════════════
  //  TRANSMISI (V-Belt, Roller, Rantai, Kopling)
  // ══════════════════════════════
  { id: "ws-020", name: "V-Belt CVT Original", brand: "Honda Genuine", price: 110000, category: "Transmisi", description: "V-Belt CVT OEM Honda. Akselerasi halus dan transmisi responsif.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy"], rating: 4.7, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/9/5/vbelt-honda-beat.jpg" },
  { id: "ws-021", name: "V-Belt CVT Premium", brand: "Dayco", price: 135000, category: "Transmisi", description: "V-Belt Dayco premium untuk matic 150cc+. Tahan panas, durabilitas tinggi.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-adv-160", "yamaha-nmax", "yamaha-aerox"], rating: 4.8, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/12/15/dayco-vbelt-premium.jpg" },
  { id: "ws-022", name: "Roller Set CVT 8g (6pcs)", brand: "KVB", price: 42000, category: "Transmisi", description: "Set roller CVT isi 6 buah berat 8 gram. Pengaruh ke akselerasi.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy"], rating: 4.2, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/7/20/roller-cvt-kvb.jpg" },
  { id: "ws-023", name: "Roller Set CVT 10g (6pcs)", brand: "TDR Racing", price: 55000, category: "Transmisi", description: "Roller CVT racing TDR 10 gram. Balance antara akselerasi dan top speed.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-adv-160", "yamaha-nmax", "yamaha-aerox"], rating: 4.6, badge: "NEW", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/2/14/tdr-roller-racing.jpg" },
  { id: "ws-024", name: "Rantai Motor Kit 428H", brand: "TK Racing", price: 185000, category: "Transmisi", description: "Set rantai dan gear kit TK Racing 428H. Kuat, tahan karat, presisi.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-supra-x", "honda-cb150x", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155", "yamaha-wr155", "suzuki-gsx-r150", "suzuki-gsx-s150", "suzuki-satria-fu"], rating: 4.7, badge: "BEST SELLER", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/4/25/tk-racing-chain-kit.jpg" },
  { id: "ws-025", name: "Gear Set Premium 520", brand: "SSS", price: 250000, category: "Transmisi", description: "Gear set SSS premium ukuran 520 untuk motor 250cc. Material alloy.", inStock: false, motorcycleIds: ["kawa-ninja-250", "kawa-z250", "kawa-ninja-zx25r", "yamaha-xmax"], rating: 4.5, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/7/3/sss-gear-set-520.jpg" },
  { id: "ws-026", name: "Kabel Kopling", brand: "Federal Parts", price: 28000, category: "Transmisi", description: "Kabel kopling berkualitas Federal Parts. Responsif dan tahan lama.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-supra-x", "honda-crf-150l", "honda-cb150x", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-wr155", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250", "kawa-w175", "kawa-ninja-zx25r"], rating: 4.4, badge: "VALUE PICK", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/8/10/kabel-kopling-federal.jpg" },
  { id: "ws-044", name: "Kabel Gas Universal", brand: "Federal Parts", price: 25000, category: "Transmisi", description: "Kabel gas berkualitas untuk berbagai motor. Responsif dan awet.", inStock: true, motorcycleIds: ["honda-supra-x", "yamaha-vixion", "suzuki-satria-fu", "kawa-w175"], rating: 4.2, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2020/6/15/kabel-gas-federal.jpg" },
  { id: "ws-046", name: "Kampas Kopling Set", brand: "Honda Genuine", price: 125000, category: "Transmisi", description: "Set kampas kopling OEM Honda untuk motor manual. Cengkeraman presisi.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-supra-x", "honda-crf-150l", "honda-cb150x"], rating: 4.7, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/6/28/kampas-kopling-honda.jpg" },
  { id: "ws-047", name: "Kampas Kopling Set", brand: "Yamaha Genuine", price: 130000, category: "Transmisi", description: "Set kampas kopling OEM Yamaha. Perpindahan gigi halus dan responsif.", inStock: true, motorcycleIds: ["yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155", "yamaha-wr155"], rating: 4.8, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/1/22/kampas-kopling-yamaha.jpg" },
  { id: "ws-059", name: "Per CVT 1500 RPM", brand: "KTC Racing", price: 48000, category: "Transmisi", description: "Per CVT racing 1500 RPM untuk akselerasi lebih responsif.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy", "honda-vario-160"], rating: 4.4, badge: "NEW", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/8/20/per-cvt-ktc-racing.jpg" },

  // ══════════════════════════════
  //  VESPA SPECIFIC
  // ══════════════════════════════
  { id: "ws-033", name: "Oli Mesin Vespa 1L", brand: "Piaggio Genuine", price: 95000, category: "Oli & Pelumas", description: "Oli mesin original Piaggio untuk Vespa. Formula khusus mesin i-get.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx", "vespa-gts", "vespa-s150"], rating: 4.8, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/11/15/piaggio-engine-oil.jpg" },
  { id: "ws-034", name: "Kampas Rem Depan Vespa", brand: "Piaggio Genuine", price: 85000, category: "Rem", description: "Disc brake pad OEM Vespa. Pengereman presisi khas Italia.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx", "vespa-gts", "vespa-s150"], rating: 4.7, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/3/8/vespa-brake-pad.jpg" },
  { id: "ws-035", name: "V-Belt Vespa i-get", brand: "Piaggio Genuine", price: 175000, category: "Transmisi", description: "V-Belt CVT original Vespa untuk mesin i-get. Transmisi halus premium.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx", "vespa-s150"], rating: 4.9, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/10/20/vespa-vbelt-iget.jpg" },
  { id: "ws-036", name: "Filter Udara Vespa", brand: "Piaggio Genuine", price: 45000, category: "Mesin", description: "Element filter udara OEM Vespa. Menjaga performa mesin i-get.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx", "vespa-gts", "vespa-s150"], rating: 4.6, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/5/15/vespa-air-filter.jpg" },
  { id: "ws-037", name: "Ban Vespa 120/70-12", brand: "Michelin City Grip 2", price: 450000, category: "Ban", description: "Ban premium Michelin untuk Vespa. Grip luar biasa, tampilan stylish.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx", "vespa-gts", "vespa-s150"], rating: 4.9, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/9/3/michelin-city-grip-2.jpg" },
  { id: "ws-038", name: "Aki Vespa MF 9Ah", brand: "Yuasa", price: 385000, category: "Kelistrikan", description: "Aki Yuasa 9Ah khusus Vespa. Daya tinggi untuk sistem kelistrikan lengkap.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-gts", "vespa-s150"], rating: 4.8, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/6/25/yuasa-9ah-vespa.jpg" },

  // ══════════════════════════════
  //  SUZUKI SPECIFIC
  // ══════════════════════════════
  { id: "ws-039", name: "Oli Mesin Ecstar 0.8L", brand: "Suzuki Ecstar", price: 40000, category: "Oli & Pelumas", description: "Oli mesin Ecstar formula Suzuki. Perlindungan optimal untuk mesin Suzuki.", inStock: true, motorcycleIds: ["suzuki-nex-ii", "suzuki-address", "suzuki-burgman", "suzuki-avenis", "suzuki-gsx-r150", "suzuki-gsx-s150", "suzuki-satria-fu"], rating: 4.5, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/4/18/suzuki-ecstar-oil.jpg" },
  { id: "ws-040", name: "Kampas Rem Suzuki OEM", brand: "Suzuki Genuine", price: 42000, category: "Rem", description: "Kampas rem original Suzuki. Daya henti optimal dan presisi.", inStock: true, motorcycleIds: ["suzuki-gsx-r150", "suzuki-gsx-s150", "suzuki-satria-fu", "suzuki-burgman", "suzuki-avenis"], rating: 4.6, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/2/10/suzuki-brake-pad.jpg" },

  // ══════════════════════════════
  //  KAWASAKI SPECIFIC
  // ══════════════════════════════
  { id: "ws-041", name: "Oli Mesin Kawasaki KGO 1L", brand: "Kawasaki Genuine", price: 72000, category: "Oli & Pelumas", description: "Oli mesin OEM Kawasaki 10W-40. Formula khusus mesin Kawasaki.", inStock: true, motorcycleIds: ["kawa-ninja-250", "kawa-ninja-150", "kawa-z250", "kawa-klx-150", "kawa-w175", "kawa-j125", "kawa-ninja-zx25r"], rating: 4.6, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/7/30/kawasaki-kgo-oil.jpg" },
  { id: "ws-043", name: "Ban Trail 80/100-21", brand: "Dunlop D952", price: 285000, category: "Ban", description: "Ban trail offroad Dunlop. Grip tanah, lumpur, dan batu terbaik.", inStock: true, motorcycleIds: ["kawa-klx-150", "honda-crf-150l", "yamaha-wr155"], rating: 4.8, badge: "BEST SELLER", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/4/28/dunlop-d952-trail.jpg" },

  // ══════════════════════════════
  //  BODY & EKSTERIOR
  // ══════════════════════════════
  { id: "ws-060", name: "Spion Original Kiri Kanan", brand: "Honda Genuine", price: 85000, category: "Body & Eksterior", description: "Set spion kiri kanan OEM Honda. Tampilan bersih dan pandangan jelas.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "honda-pcx-160", "honda-adv-160", "honda-stylo-160"], rating: 4.5, badge: "OEM", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/3/25/spion-honda-genuine.jpg" },
  { id: "ws-061", name: "Handgrip Universal Premium", brand: "Daytona", price: 55000, category: "Body & Eksterior", description: "Handgrip Daytona premium universal. Anti slip, nyaman, tampilan racing.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155", "suzuki-gsx-r150", "kawa-ninja-250", "kawa-z250", "kawa-w175"], rating: 4.6, badge: "BEST SELLER", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/7/15/daytona-handgrip.jpg" },
  { id: "ws-062", name: "Knalpot Racing Stainless", brand: "R9 Racing", price: 450000, category: "Body & Eksterior", description: "Knalpot R9 Racing stainless. Suara racing, performa meningkat, legal road use.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "suzuki-gsx-r150", "kawa-ninja-250"], rating: 4.8, badge: "BEST SELLER", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/10/5/r9-racing-exhaust.jpg" },
  { id: "ws-063", name: "Visor Windshield NMAX", brand: "MHR", price: 125000, category: "Body & Eksterior", description: "Visor windshield tambahan untuk NMAX. Perlindungan angin dan hujan.", inStock: true, motorcycleIds: ["yamaha-nmax"], rating: 4.4, badge: "NEW", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/9/12/visor-nmax-mhr.jpg" },

  // ══════════════════════════════
  //  SUSPENSI
  // ══════════════════════════════
  { id: "ws-064", name: "Shock Belakang YSS G-Series", brand: "YSS", price: 650000, category: "Suspensi", description: "Shock absorber YSS G-Series dual tabung. Nyaman harian, stabil kecepatan tinggi.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "yamaha-nmax", "yamaha-aerox", "yamaha-mio"], rating: 4.8, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/8/28/yss-g-series-shock.jpg" },
  { id: "ws-065", name: "Shock Belakang YSS Pro-X", brand: "YSS", price: 1250000, category: "Suspensi", description: "Shock YSS Pro-X adjustable preload & rebound. Level racing untuk harian.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "suzuki-gsx-r150", "kawa-ninja-250", "kawa-z250"], rating: 4.9, badge: "RECOMMENDED", imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2022/3/18/yss-pro-x-shock.jpg" },
  { id: "ws-066", name: "Oli Shock Depan SAE 10", brand: "Kayaba", price: 35000, category: "Suspensi", description: "Oli shock depan Kayaba SAE 10. Menjaga kelembutan suspensi depan.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155", "suzuki-gsx-r150", "kawa-ninja-250", "kawa-z250", "kawa-w175"], rating: 4.5, imageUrl: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/5/20/kayaba-fork-oil.jpg" },
];

/** Get spareparts for a specific motorcycle */
export function getSparepartsForMotorcycle(motorcycleId: string): WizardSparepart[] {
  if (motorcycleId === "universal-motorcycle") {
    // Return all items as dummy universal data
    return wizardSpareparts;
  }
  return wizardSpareparts.filter(sp => sp.motorcycleIds.includes(motorcycleId));
}

/** Format Rupiah */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
