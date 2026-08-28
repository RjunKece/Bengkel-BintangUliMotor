/* ═══════════════════════════════════════════════════════
   MOTORCYCLE & SPAREPART WIZARD DATA
   Complete data model for the interactive sparepart wizard
   ═══════════════════════════════════════════════════════ */

/* ─── Types ───────────────────────────────── */
export type Brand = "Honda" | "Yamaha" | "Suzuki" | "Kawasaki" | "Vespa";
export type Transmission = "Matic" | "Manual";

export interface Motorcycle {
  id: string;
  name: string;
  brand: Brand;
  transmission: Transmission;
  cc: number;
  year: string;
  tagline: string;
}

export interface WizardSparepart {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: string;
  description: string;
  inStock: boolean;
  motorcycleIds: string[]; // links to motorcycle.id
}

/* ─── Brand Metadata ──────────────────────── */
export const brands: { name: Brand; tagline: string; color: string; logoUrl: string }[] = [
  { name: "Honda", tagline: "One Heart", color: "#CC0000", logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Honda_Logo.svg/512px-Honda_Logo.svg.png" },
  { name: "Yamaha", tagline: "Semakin di Depan", color: "#0046AD", logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Yamaha_Motor_Logo_%28logotype_and_shield%29.svg/512px-Yamaha_Motor_Logo_%28logotype_and_shield%29.svg.png" },
  { name: "Suzuki", tagline: "Way of Life", color: "#003DA5", logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Suzuki_logo_2.svg/512px-Suzuki_logo_2.svg.png" },
  { name: "Kawasaki", tagline: "Let the Good Times Roll", color: "#009A44", logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Kawasaki_Heavy_Industries_Motorcycle_%26_Engine_logo.svg/512px-Kawasaki_Heavy_Industries_Motorcycle_%26_Engine_logo.svg.png" },
  { name: "Vespa", tagline: "Dolce Vita", color: "#006A4E", logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Vespa_logo.svg/512px-Vespa_logo.svg.png" },
];

/* ─── Motorcycle Database ─────────────────── */
export const motorcycles: Motorcycle[] = [
  // ── Honda Matic ──
  { id: "honda-beat", name: "Beat", brand: "Honda", transmission: "Matic", cc: 110, year: "2024", tagline: "Motor matic terlaris Indonesia" },
  { id: "honda-vario-125", name: "Vario 125", brand: "Honda", transmission: "Matic", cc: 125, year: "2024", tagline: "Matic premium dengan eSP+" },
  { id: "honda-vario-160", name: "Vario 160", brand: "Honda", transmission: "Matic", cc: 160, year: "2024", tagline: "Performa tinggi, desain sporty" },
  { id: "honda-scoopy", name: "Scoopy", brand: "Honda", transmission: "Matic", cc: 110, year: "2024", tagline: "Stylish dan fashionable" },
  { id: "honda-pcx-160", name: "PCX 160", brand: "Honda", transmission: "Matic", cc: 160, year: "2024", tagline: "Premium matic flagship" },
  // ── Honda Manual ──
  { id: "honda-cbr-150r", name: "CBR 150R", brand: "Honda", transmission: "Manual", cc: 150, year: "2024", tagline: "Sport fairing bertenaga" },
  { id: "honda-cb150r", name: "CB150R Streetfire", brand: "Honda", transmission: "Manual", cc: 150, year: "2024", tagline: "Naked sport jalanan" },
  { id: "honda-supra-x", name: "Supra X 125", brand: "Honda", transmission: "Manual", cc: 125, year: "2024", tagline: "Bebek irit dan tangguh" },
  { id: "honda-crf-150l", name: "CRF 150L", brand: "Honda", transmission: "Manual", cc: 150, year: "2024", tagline: "Trail adventure sejati" },

  // ── Yamaha Matic ──
  { id: "yamaha-nmax", name: "NMAX 155", brand: "Yamaha", transmission: "Matic", cc: 155, year: "2024", tagline: "MAX Series premium scooter" },
  { id: "yamaha-aerox", name: "Aerox 155", brand: "Yamaha", transmission: "Matic", cc: 155, year: "2024", tagline: "Sporty matic bertenaga" },
  { id: "yamaha-mio", name: "Mio M3", brand: "Yamaha", transmission: "Matic", cc: 125, year: "2024", tagline: "Matic entry level terpercaya" },
  { id: "yamaha-fazzio", name: "Fazzio", brand: "Yamaha", transmission: "Matic", cc: 125, year: "2024", tagline: "Retro modern hybrid" },
  { id: "yamaha-xmax", name: "XMAX 250", brand: "Yamaha", transmission: "Matic", cc: 250, year: "2024", tagline: "Big scooter kelas premium" },
  // ── Yamaha Manual ──
  { id: "yamaha-r15", name: "R15 V4", brand: "Yamaha", transmission: "Manual", cc: 155, year: "2024", tagline: "Sport fairing VVA bertenaga" },
  { id: "yamaha-mt15", name: "MT-15", brand: "Yamaha", transmission: "Manual", cc: 155, year: "2024", tagline: "Dark side of Japan" },
  { id: "yamaha-vixion", name: "Vixion R", brand: "Yamaha", transmission: "Manual", cc: 155, year: "2024", tagline: "Naked sport legendaris" },
  { id: "yamaha-xsr155", name: "XSR 155", brand: "Yamaha", transmission: "Manual", cc: 155, year: "2024", tagline: "Neo-retro sport heritage" },

  // ── Suzuki Matic ──
  { id: "suzuki-nex-ii", name: "NEX II", brand: "Suzuki", transmission: "Matic", cc: 115, year: "2024", tagline: "Matic ringan dan lincah" },
  { id: "suzuki-address", name: "Address FI", brand: "Suzuki", transmission: "Matic", cc: 113, year: "2024", tagline: "Matic efisien berteknologi" },
  { id: "suzuki-burgman", name: "Burgman Street", brand: "Suzuki", transmission: "Matic", cc: 125, year: "2024", tagline: "Elegant urban scooter" },
  // ── Suzuki Manual ──
  { id: "suzuki-gsx-r150", name: "GSX-R150", brand: "Suzuki", transmission: "Manual", cc: 150, year: "2024", tagline: "Full fairing track-ready" },
  { id: "suzuki-gsx-s150", name: "GSX-S150", brand: "Suzuki", transmission: "Manual", cc: 150, year: "2024", tagline: "Naked sport agresif" },
  { id: "suzuki-satria-fu", name: "Satria F150 FI", brand: "Suzuki", transmission: "Manual", cc: 150, year: "2024", tagline: "Bebek sport ikonik" },

  // ── Kawasaki Manual ──
  { id: "kawa-ninja-250", name: "Ninja 250", brand: "Kawasaki", transmission: "Manual", cc: 250, year: "2024", tagline: "Sportbike parallel-twin" },
  { id: "kawa-ninja-150", name: "Ninja R/SS", brand: "Kawasaki", transmission: "Manual", cc: 150, year: "2024", tagline: "Legenda 2-tak Kawasaki" },
  { id: "kawa-z250", name: "Z250", brand: "Kawasaki", transmission: "Manual", cc: 250, year: "2024", tagline: "Naked sport agresif" },
  { id: "kawa-klx-150", name: "KLX 150", brand: "Kawasaki", transmission: "Manual", cc: 150, year: "2024", tagline: "Trail adventure tangguh" },
  { id: "kawa-w175", name: "W175", brand: "Kawasaki", transmission: "Manual", cc: 175, year: "2024", tagline: "Retro modern klasik" },
  // ── Kawasaki Matic ──
  { id: "kawa-j125", name: "J125", brand: "Kawasaki", transmission: "Matic", cc: 125, year: "2024", tagline: "Matic sporty Kawasaki" },

  // ── Vespa Matic ──
  { id: "vespa-sprint", name: "Sprint 150", brand: "Vespa", transmission: "Matic", cc: 150, year: "2024", tagline: "Sporty Italian style" },
  { id: "vespa-primavera", name: "Primavera 150", brand: "Vespa", transmission: "Matic", cc: 150, year: "2024", tagline: "Elegan klasik Italia" },
  { id: "vespa-lx", name: "LX 125", brand: "Vespa", transmission: "Matic", cc: 125, year: "2024", tagline: "Gaya hidup premium" },
  { id: "vespa-gts", name: "GTS 300", brand: "Vespa", transmission: "Matic", cc: 300, year: "2024", tagline: "Grand Touring flagship" },
];

/* ─── Get motorcycles by brand & transmission ─ */
export function getMotorcycles(brand: Brand, transmission: Transmission): Motorcycle[] {
  return motorcycles.filter(m => m.brand === brand && m.transmission === transmission);
}

/* ─── Sparepart Database (linked to motorcycles) ─── */
export const wizardSpareparts: WizardSparepart[] = [
  // ── Universal / Multi-motor ──
  { id: "ws-001", name: "Oli Mesin Yamalube Blue Core 0.8L", brand: "Yamalube", price: 35000, category: "Oli & Pelumas", description: "Oli mesin matic Yamaha untuk perlindungan optimal Blue Core engine.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-aerox", "yamaha-mio", "yamaha-fazzio", "yamaha-xmax"] },
  { id: "ws-002", name: "Oli Mesin MPX2 0.8L", brand: "Honda Genuine", price: 38000, category: "Oli & Pelumas", description: "Oli matic Honda MPX2 untuk mesin eSP+. Perlindungan mesin harian.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "honda-pcx-160"] },
  { id: "ws-003", name: "Oli Mesin Castrol Power1 1L", brand: "Castrol", price: 85000, category: "Oli & Pelumas", description: "Oli sintetis premium untuk motor sport manual. Perlindungan mesin maksimal.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250"] },
  { id: "ws-004", name: "Oli Gardan Yamalube 100ml", brand: "Yamalube", price: 22000, category: "Oli & Pelumas", description: "Oli gardan khusus matic Yamaha. Transmisi halus dan awet.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-aerox", "yamaha-mio", "yamaha-fazzio", "yamaha-xmax"] },

  // ── Kampas Rem ──
  { id: "ws-005", name: "Kampas Rem Depan Original", brand: "Honda Genuine", price: 45000, category: "Rem", description: "Kampas rem depan OEM Honda. Daya cengkeram optimal dan tahan lama.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "honda-pcx-160"] },
  { id: "ws-006", name: "Kampas Rem Depan Disc", brand: "Yamaha Genuine", price: 48000, category: "Rem", description: "Disc brake pad original Yamaha. Pengereman presisi di segala kondisi.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-aerox", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155"] },
  { id: "ws-007", name: "Kampas Rem Belakang Tromol", brand: "Indopart", price: 32000, category: "Rem", description: "Kampas rem tromol belakang berkualitas. Cocok untuk berbagai motor matic.", inStock: true, motorcycleIds: ["honda-beat", "honda-scoopy", "yamaha-mio", "yamaha-fazzio", "suzuki-nex-ii", "suzuki-address"] },
  { id: "ws-008", name: "Kampas Rem Racing", brand: "Vesrah", price: 75000, category: "Rem", description: "Kampas rem aftermarket kualitas Jepang. Daya cengkeram tinggi untuk riding agresif.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250"] },

  // ── Ban ──
  { id: "ws-009", name: "Ban Tubeless 80/90-14", brand: "IRC", price: 165000, category: "Ban", description: "Ban tubeless IRC ukuran standar matic. Grip kuat di segala kondisi jalan.", inStock: true, motorcycleIds: ["honda-beat", "honda-scoopy", "yamaha-mio", "yamaha-fazzio", "suzuki-nex-ii", "suzuki-address"] },
  { id: "ws-010", name: "Ban Tubeless 90/80-14", brand: "FDR Sport XR Evo", price: 195000, category: "Ban", description: "Ban tubeless sport untuk matic premium. Tapak sporty, grip basah optimal.", inStock: true, motorcycleIds: ["honda-vario-125", "honda-vario-160", "yamaha-aerox"] },
  { id: "ws-011", name: "Ban Tubeless 110/80-14", brand: "Michelin Pilot Street", price: 320000, category: "Ban", description: "Ban premium Michelin untuk big matic. Performa dan durabilitas terbaik.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-xmax", "honda-pcx-160"] },
  { id: "ws-012", name: "Ban Tubeless 100/80-17", brand: "IRC Road Winner", price: 275000, category: "Ban", description: "Ban sport ukuran 17 inch. Cocok untuk motor sport dan naked.", inStock: false, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250"] },
  { id: "ws-013", name: "Ban Dual Purpose 2.75-21", brand: "IRC GP-22", price: 210000, category: "Ban", description: "Ban trail depan off-road/on-road. Cocok untuk adventure riding.", inStock: true, motorcycleIds: ["honda-crf-150l", "kawa-klx-150"] },

  // ── Busi ──
  { id: "ws-014", name: "Busi Standard CPR8EA-9", brand: "NGK", price: 18000, category: "Kelistrikan", description: "Busi standar NGK untuk motor matic Honda. Performa mesin stabil.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy"] },
  { id: "ws-015", name: "Busi Iridium CR8EIX", brand: "NGK", price: 78000, category: "Kelistrikan", description: "Busi Iridium NGK premium. Pembakaran efisien, akselerasi responsif.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "yamaha-vixion"] },
  { id: "ws-016", name: "Busi Racing Iridium", brand: "Denso", price: 85000, category: "Kelistrikan", description: "Busi Denso Iridium Racing. Performa tinggi untuk motor sport.", inStock: true, motorcycleIds: ["yamaha-r15", "yamaha-mt15", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250"] },

  // ── Filter ──
  { id: "ws-017", name: "Filter Udara Original", brand: "Honda Genuine", price: 28000, category: "Mesin", description: "Filter udara OEM Honda. Menjaga kebersihan udara masuk ke mesin.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-vario-160", "honda-scoopy", "honda-pcx-160"] },
  { id: "ws-018", name: "Filter Udara Original", brand: "Yamaha Genuine", price: 30000, category: "Mesin", description: "Filter udara OEM Yamaha. Filtrasi optimal untuk performa mesin.", inStock: true, motorcycleIds: ["yamaha-nmax", "yamaha-aerox", "yamaha-mio", "yamaha-fazzio", "yamaha-r15", "yamaha-mt15"] },
  { id: "ws-019", name: "Filter Oli", brand: "Honda Genuine", price: 15000, category: "Mesin", description: "Saringan oli mesin Honda. Menjaga kebersihan oli dan umur mesin.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-crf-150l"] },

  // ── V-Belt & Roller (Matic) ──
  { id: "ws-020", name: "V-Belt CVT Original", brand: "Honda Genuine", price: 110000, category: "Transmisi", description: "V-Belt CVT OEM Honda. Akselerasi halus dan transmisi responsif.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy"] },
  { id: "ws-021", name: "V-Belt CVT Premium", brand: "Dayco", price: 135000, category: "Transmisi", description: "V-Belt Dayco premium untuk matic 150cc+. Tahan panas, durabilitas tinggi.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "yamaha-nmax", "yamaha-aerox"] },
  { id: "ws-022", name: "Roller Set CVT 8g (6pcs)", brand: "KVB", price: 42000, category: "Transmisi", description: "Set roller CVT isi 6 buah berat 8 gram. Pengaruh ke akselerasi.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy"] },
  { id: "ws-023", name: "Roller Set CVT 10g (6pcs)", brand: "TDR Racing", price: 55000, category: "Transmisi", description: "Roller CVT racing TDR 10 gram. Balance antara akselerasi dan top speed.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "yamaha-nmax", "yamaha-aerox"] },

  // ── Rantai & Gear (Manual) ──
  { id: "ws-024", name: "Rantai Motor Kit 428H", brand: "TK Racing", price: 185000, category: "Transmisi", description: "Set rantai dan gear kit TK Racing 428H. Kuat, tahan karat, presisi.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-supra-x", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155", "suzuki-gsx-r150", "suzuki-gsx-s150", "suzuki-satria-fu"] },
  { id: "ws-025", name: "Gear Set Premium 520", brand: "SSS", price: 250000, category: "Transmisi", description: "Gear set SSS premium ukuran 520 untuk motor 250cc. Material alloy.", inStock: false, motorcycleIds: ["kawa-ninja-250", "kawa-z250", "yamaha-xmax"] },
  { id: "ws-026", name: "Kabel Kopling", brand: "Federal Parts", price: 28000, category: "Transmisi", description: "Kabel kopling berkualitas Federal Parts. Responsif dan tahan lama.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-supra-x", "honda-crf-150l", "yamaha-r15", "yamaha-mt15", "yamaha-vixion", "suzuki-gsx-r150", "suzuki-gsx-s150", "kawa-ninja-250", "kawa-z250", "kawa-w175"] },

  // ── Kelistrikan ──
  { id: "ws-027", name: "Aki Motor MF 5Ah", brand: "GS Astra", price: 195000, category: "Kelistrikan", description: "Aki maintenance-free GS Astra. Daya starter kuat dan bebas perawatan.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy", "yamaha-mio", "yamaha-fazzio", "suzuki-nex-ii", "suzuki-address"] },
  { id: "ws-028", name: "Aki Motor MF 7Ah", brand: "Yuasa", price: 285000, category: "Kelistrikan", description: "Aki Yuasa 7Ah untuk motor 150cc+. Daya tinggi dan tahan lama.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-cbr-150r", "honda-cb150r", "yamaha-nmax", "yamaha-aerox", "yamaha-r15", "yamaha-mt15", "suzuki-gsx-r150", "kawa-ninja-250"] },
  { id: "ws-029", name: "Lampu LED Depan H4 DC", brand: "Osram", price: 55000, category: "Kelistrikan", description: "Lampu LED H4 Osram putih terang. Hemat energi, umur pakai 5x lebih lama.", inStock: true, motorcycleIds: ["honda-supra-x", "yamaha-vixion", "suzuki-satria-fu", "kawa-w175"] },
  { id: "ws-030", name: "Lampu LED Projector", brand: "Autovision", price: 125000, category: "Kelistrikan", description: "Lampu LED projector aftermarket. Pencahayaan fokus dan modern.", inStock: false, motorcycleIds: ["honda-cbr-150r", "yamaha-r15", "suzuki-gsx-r150", "kawa-ninja-250"] },

  // ── Bearing ──
  { id: "ws-031", name: "Bearing Roda 6301 ZZ", brand: "NTN Japan", price: 32000, category: "Mesin", description: "Bearing roda kualitas Jepang. Putaran halus, tahan lama, presisi tinggi.", inStock: true, motorcycleIds: ["honda-beat", "honda-vario-125", "honda-scoopy", "yamaha-mio", "yamaha-fazzio", "suzuki-nex-ii"] },
  { id: "ws-032", name: "Bearing Roda 6302 ZZ", brand: "SKF", price: 45000, category: "Mesin", description: "Bearing premium SKF untuk motor 150cc+. Grade industri, ultra presisi.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-cbr-150r", "yamaha-nmax", "yamaha-aerox", "yamaha-r15", "suzuki-gsx-r150", "kawa-ninja-250"] },

  // ── Vespa Specific ──
  { id: "ws-033", name: "Oli Mesin Vespa 1L", brand: "Piaggio Genuine", price: 95000, category: "Oli & Pelumas", description: "Oli mesin original Piaggio untuk Vespa. Formula khusus mesin i-get.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx", "vespa-gts"] },
  { id: "ws-034", name: "Kampas Rem Depan Vespa", brand: "Piaggio Genuine", price: 85000, category: "Rem", description: "Disc brake pad OEM Vespa. Pengereman presisi khas Italia.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx", "vespa-gts"] },
  { id: "ws-035", name: "V-Belt Vespa i-get", brand: "Piaggio Genuine", price: 175000, category: "Transmisi", description: "V-Belt CVT original Vespa untuk mesin i-get. Transmisi halus premium.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx"] },
  { id: "ws-036", name: "Filter Udara Vespa", brand: "Piaggio Genuine", price: 45000, category: "Mesin", description: "Element filter udara OEM Vespa. Menjaga performa mesin i-get.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx", "vespa-gts"] },
  { id: "ws-037", name: "Ban Vespa 120/70-12", brand: "Michelin City Grip 2", price: 450000, category: "Ban", description: "Ban premium Michelin untuk Vespa. Grip luar biasa, tampilan stylish.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-lx", "vespa-gts"] },
  { id: "ws-038", name: "Aki Vespa MF 9Ah", brand: "Yuasa", price: 385000, category: "Kelistrikan", description: "Aki Yuasa 9Ah khusus Vespa. Daya tinggi untuk sistem kelistrikan lengkap.", inStock: true, motorcycleIds: ["vespa-sprint", "vespa-primavera", "vespa-gts"] },

  // ── Suzuki Specific ──
  { id: "ws-039", name: "Oli Mesin Ecstar 0.8L", brand: "Suzuki Ecstar", price: 40000, category: "Oli & Pelumas", description: "Oli mesin Ecstar formula Suzuki. Perlindungan optimal untuk mesin Suzuki.", inStock: true, motorcycleIds: ["suzuki-nex-ii", "suzuki-address", "suzuki-burgman", "suzuki-gsx-r150", "suzuki-gsx-s150", "suzuki-satria-fu"] },
  { id: "ws-040", name: "Kampas Rem Suzuki OEM", brand: "Suzuki Genuine", price: 42000, category: "Rem", description: "Kampas rem original Suzuki. Daya henti optimal dan presisi.", inStock: true, motorcycleIds: ["suzuki-gsx-r150", "suzuki-gsx-s150", "suzuki-satria-fu", "suzuki-burgman"] },

  // ── Kawasaki Specific ──
  { id: "ws-041", name: "Oli Mesin Kawasaki KGO 1L", brand: "Kawasaki Genuine", price: 72000, category: "Oli & Pelumas", description: "Oli mesin OEM Kawasaki 10W-40. Formula khusus mesin Kawasaki.", inStock: true, motorcycleIds: ["kawa-ninja-250", "kawa-ninja-150", "kawa-z250", "kawa-klx-150", "kawa-w175", "kawa-j125"] },
  { id: "ws-042", name: "Filter Udara KLX/CRF", brand: "Twin Air", price: 95000, category: "Mesin", description: "Filter udara foam racing Twin Air. Filtrasi superior untuk trail.", inStock: true, motorcycleIds: ["kawa-klx-150", "honda-crf-150l"] },
  { id: "ws-043", name: "Ban Trail 80/100-21", brand: "Dunlop D952", price: 285000, category: "Ban", description: "Ban trail offroad Dunlop. Grip tanah, lumpur, dan batu terbaik.", inStock: true, motorcycleIds: ["kawa-klx-150", "honda-crf-150l"] },

  // ── Extra Parts ──
  { id: "ws-044", name: "Kabel Gas Universal", brand: "Federal Parts", price: 25000, category: "Transmisi", description: "Kabel gas berkualitas untuk berbagai motor. Responsif dan awet.", inStock: true, motorcycleIds: ["honda-supra-x", "yamaha-vixion", "suzuki-satria-fu", "kawa-w175"] },
  { id: "ws-045", name: "Seal Shock Depan (Set)", brand: "NOK Japan", price: 35000, category: "Mesin", description: "Seal shock depan original NOK Jepang. Mencegah kebocoran oli shock.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "yamaha-r15", "yamaha-mt15", "suzuki-gsx-r150", "kawa-ninja-250", "kawa-z250"] },
  { id: "ws-046", name: "Kampas Kopling Set", brand: "Honda Genuine", price: 125000, category: "Transmisi", description: "Set kampas kopling OEM Honda untuk motor manual. Cengkeraman presisi.", inStock: true, motorcycleIds: ["honda-cbr-150r", "honda-cb150r", "honda-supra-x", "honda-crf-150l"] },
  { id: "ws-047", name: "Kampas Kopling Set", brand: "Yamaha Genuine", price: 130000, category: "Transmisi", description: "Set kampas kopling OEM Yamaha. Perpindahan gigi halus dan responsif.", inStock: true, motorcycleIds: ["yamaha-r15", "yamaha-mt15", "yamaha-vixion", "yamaha-xsr155"] },
  { id: "ws-048", name: "Water Pump Seal", brand: "Honda Genuine", price: 18000, category: "Mesin", description: "Seal water pump original Honda. Mencegah kebocoran coolant mesin.", inStock: true, motorcycleIds: ["honda-vario-160", "honda-pcx-160", "honda-cbr-150r"] },
];

/** Get spareparts for a specific motorcycle */
export function getSparepartsForMotorcycle(motorcycleId: string): WizardSparepart[] {
  if (motorcycleId === "universal-motorcycle") {
    // Return all items with category "Oli & Pelumas", "Rem", "Ban" or "Kelistrikan" as dummy universal data
    return wizardSpareparts.filter(sp => 
      sp.category === "Oli & Pelumas" || 
      sp.category === "Rem" || 
      sp.category === "Ban" || 
      sp.category === "Kelistrikan" ||
      sp.category === "Transmisi" ||
      sp.category === "Mesin"
    );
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
