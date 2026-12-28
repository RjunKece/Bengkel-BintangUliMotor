import {
  motorcycles,
  wizardSpareparts,
  type Motorcycle,
} from "@/data/motorcycles";

export type EffortLevel = "Ringan" | "Sedang" | "Sulit";

export interface ProductPricingTiers {
  subCategory: string;
  aliases: string[];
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

export interface RichProductInfo extends ProductPricingTiers {
  motorArea: string;
  areaIcon: string;
  areaBadgeClass: string;
  placementDetail: string;
  functionSummary: string;
  serviceInterval: string;
  installTime: string;
  installDifficulty: string;
  compatibleMotors: Array<{
    name: string;
    brand?: string;
    transmission?: string;
    cc?: number;
  }>;
  retailPriceUmum: number;
  mitraPriceBengkel: number;
}

/**
 * Compute distinct 3-tier percentage markups per product type & mechanic effort:
 * 1. Bengkel / Mitra: 5% - 10%
 * 2. Bawa Pulang / Umum: 15% - 20%
 * 3. Sekalian Pasang: 20% - 55% depending on mechanic disassembly effort
 */
export function parseAliasesField(raw?: string[] | string | null): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      return raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export function getProductPricingTiers(product: {
  name?: string;
  price?: number;
  category?: { name?: string } | string | null;
  aliases?: string[] | string | null;
  subCategory?: string | null;
  workshopPercent?: number | null;
  takeawayPercent?: number | null;
  installPercent?: number | null;
  effortLevel?: EffortLevel | string | null;
}): ProductPricingTiers {
  const name = (product?.name || "").toLowerCase();
  const catName =
    typeof product?.category === "string"
      ? product.category
      : product?.category?.name || "Umum";
  const catLower = catName.toLowerCase();
  const basePrice = Math.max(0, Number(product?.price || 0));

  let subCategory = product?.subCategory || "Sparepart Umum";
  let aliases: string[] = parseAliasesField(product?.aliases);
  let workshopPercent = 8;
  let takeawayPercent = 18;
  let installPercent = 28;
  let effortLevel: EffortLevel = "Sedang";
  let effortNote = "Pembongkaran standar komponen & penyetelan ulang";

  if (name.includes("ban dalam") || catLower.includes("ban dalam")) {
    subCategory = "Ban Dalam";
    if (aliases.length === 0) aliases = ["Ban Dalem", "Karet Dalam Ban", "Tube Ban"];
    workshopPercent = 6;
    takeawayPercent = 16;
    installPercent = 32;
    effortLevel = "Sedang";
    effortNote = "Lepas roda, cungkil ban luar, pasang & pompa presisi";
  } else if (catLower.includes("ban") || name.includes("ban ") || name.includes("tubeless")) {
    subCategory = "Ban Luar";
    if (aliases.length === 0) aliases = ["Ban Tubeless", "Karet Luar Roda", "Tapak Ban"];
    workshopPercent = 9;
    takeawayPercent = 19;
    installPercent = 30;
    effortLevel = "Sedang";
    effortNote = "Lepas roda/knalpot matic, bongkar ban lama & pasang pentil/balancing";
  } else if (name.includes("gardan") || name.includes("gear oil")) {
    subCategory = "Oli Mesin & Gardan";
    if (aliases.length === 0) aliases = ["Oli Gearbox Matic", "Oli Rasio CVT"];
    workshopPercent = 5;
    takeawayPercent = 15;
    installPercent = 20;
    effortLevel = "Ringan";
    effortNote = "Tap & isi ulang oli gardan cepat (10 menit)";
  } else if (catLower.includes("oli") || name.includes("oli")) {
    subCategory = "Oli Mesin & Gardan";
    if (aliases.length === 0) aliases = ["Oli Motor", "Pelumas Mesin"];
    workshopPercent = 5;
    takeawayPercent = 15;
    installPercent = 20;
    effortLevel = "Ringan";
    effortNote = "Tap oli lama, bersihkan filter saringan & tuang oli baru (10-15 menit)";
  } else if (catLower.includes("rem") || catLower.includes("brake") || name.includes("kampas rem")) {
    subCategory = "Kampas & Sistem Rem";
    const isDrum = name.includes("tromol") || name.includes("belakang");
    if (aliases.length === 0) {
      aliases = isDrum
        ? ["Kampas Tromol", "Sepatu Rem Belakang"]
        : ["Dispad Rem", "Batu Rem Cakram"];
    }
    workshopPercent = 7;
    takeawayPercent = 17;
    installPercent = isDrum ? 32 : 28;
    effortLevel = "Sedang";
    effortNote = isDrum
      ? "Lepas roda belakang & knalpot (matic), bersihkan debu tromol & stel rem"
      : "Buka kaliper cakram, bersihkan piston kaliper & stel jarak main rem";
  } else if (name.includes("busi")) {
    subCategory = "Busi, Aki & Kelistrikan";
    if (aliases.length === 0) aliases = ["Pemantik Api Mesin", "Spark Plug"];
    workshopPercent = 6;
    takeawayPercent = 16;
    installPercent = 22;
    effortLevel = "Ringan";
    effortNote = "Buka dek/kop busi, pasang sesuai torsi & cek percikan pengapian";
  } else if (name.includes("aki") || name.includes("accu")) {
    subCategory = "Busi, Aki & Kelistrikan";
    if (aliases.length === 0) aliases = ["Accu Kering", "Baterai Starter Motor"];
    workshopPercent = 9;
    takeawayPercent = 20;
    installPercent = 22;
    effortLevel = "Ringan";
    effortNote = "Buka box aki, bersihkan terminal & cek voltase pengisian kiprok";
  } else if (name.includes("lampu") || name.includes("bohlam") || name.includes("relay")) {
    subCategory = "Busi, Aki & Kelistrikan";
    if (aliases.length === 0) aliases = ["Bola Lampu", "Lampu Utama / Bendik"];
    workshopPercent = 7;
    takeawayPercent = 17;
    installPercent = 25;
    effortLevel = "Ringan";
    effortNote = "Buka batok lampu/cover depan, cek jalur kabel & tes nyala fokus";
  } else if (name.includes("v-belt") || name.includes("vbelt") || name.includes("roller") || name.includes("per cvt")) {
    subCategory = "CVT, V-Belt & Rantai";
    if (aliases.length === 0) {
      aliases = name.includes("roller")
        ? ["Pelor CVT", "Batu Roller Matic"]
        : ["Vanbelt Matic", "Tali Kipas CVT", "Sabuk Matic"];
    }
    workshopPercent = 10;
    takeawayPercent = 20;
    installPercent = 35;
    effortLevel = "Sedang";
    effortNote = "Bongkar penuh bak CVT kiri, bersihkan pulley depan-belakang & gemuk CVT";
  } else if (name.includes("rantai") || name.includes("gear") || name.includes("kopling")) {
    subCategory = "CVT, V-Belt & Rantai";
    const isClutch = name.includes("kopling") && !name.includes("kabel");
    if (aliases.length === 0) {
      aliases = isClutch
        ? ["Plat Kopling Set", "Kampas Kopling Bak Kanan"]
        : ["Gear Set / Gir Paket", "Rantai Roda"];
    }
    workshopPercent = 10;
    takeawayPercent = 20;
    installPercent = isClutch ? 48 : 42;
    effortLevel = "Sulit";
    effortNote = isClutch
      ? "Tap oli mesin, bongkar bak kopling kanan, rakit plat kopling & stel jarak main"
      : "Lepas roda belakang, bongkar gir depan-belakang, potong/stel ketegangan rantai";
  } else if (name.includes("piston") || name.includes("seher") || name.includes("water pump")) {
    subCategory = "Filter, Mesin & Pendingin";
    if (aliases.length === 0) aliases = ["Seher Set", "Seker + Ring Piston"];
    workshopPercent = 10;
    takeawayPercent = 20;
    installPercent = 55;
    effortLevel = "Sulit";
    effortNote = "Turun/bongkar mesin atas, skir klep/silinder, rakit ring & setting top timing";
  } else if (name.includes("filter") || name.includes("coolant")) {
    subCategory = "Filter, Mesin & Pendingin";
    if (aliases.length === 0) aliases = ["Saringan Udara / Filter Oli", "Air Radiator"];
    workshopPercent = 7;
    takeawayPercent = 17;
    installPercent = 24;
    effortLevel = "Ringan";
    effortNote = "Buka box saringan udara/cover radiator, bersihkan rumah filter & pasang baru";
  } else if (name.includes("bearing") || name.includes("laker")) {
    subCategory = "Suspensi & Kaki-Kaki";
    if (aliases.length === 0) aliases = ["Laker Roda", "Laher Tromol / Velg"];
    workshopPercent = 8;
    takeawayPercent = 18;
    installPercent = 45;
    effortLevel = "Sulit";
    effortNote = "Lepas roda & as, ketok/treker laker lama yang macet lalu pres laker baru";
  } else if (name.includes("seal shock") || name.includes("shock") || catLower.includes("suspensi")) {
    subCategory = "Suspensi & Kaki-Kaki";
    const isFrontSeal = name.includes("seal shock");
    if (aliases.length === 0) {
      aliases = isFrontSeal
        ? ["Sil Sok Depan", "Karet As Shock Depan"]
        : ["Sokbreker Belakang", "Peredam Kejut"];
    }
    workshopPercent = 10;
    takeawayPercent = 20;
    installPercent = isFrontSeal ? 50 : 34;
    effortLevel = isFrontSeal ? "Sulit" : "Sedang";
    effortNote = isFrontSeal
      ? "Lepas roda depan & as fork, kuras oli shock, ganti sil & takar oli sok baru"
      : "Buka bodi samping/jok belakang, lepas baut dudukan shock & pasang presisi";
  } else if (name.includes("spion") || name.includes("handgrip") || name.includes("visor") || name.includes("knalpot") || name.includes("kabel")) {
    subCategory = "Bodi, Kabel & Aksesoris";
    if (aliases.length === 0) aliases = ["Part Bodi & Kontrol Setang"];
    workshopPercent = 8;
    takeawayPercent = 18;
    installPercent = name.includes("kabel") || name.includes("knalpot") ? 32 : 22;
    effortLevel = name.includes("kabel") || name.includes("knalpot") ? "Sedang" : "Ringan";
    effortNote =
      name.includes("kabel")
        ? "Buka bodi/batok, tarik jalur kabel gas/kopling baru & stel kelonggaran"
        : "Pemasangan presisi pada setang / bodi / dudukan knalpot";
  }

  const wPct = product.workshopPercent ?? workshopPercent;
  const tPct = product.takeawayPercent ?? takeawayPercent;
  const iPct = product.installPercent ?? installPercent;
  const finalEffort = (
    product.effortLevel === "Ringan" ||
    product.effortLevel === "Sedang" ||
    product.effortLevel === "Sulit"
      ? product.effortLevel
      : effortLevel
  ) as EffortLevel;

  return {
    subCategory,
    aliases,
    basePrice,
    workshopPercent: wPct,
    workshopPrice: Math.round((basePrice * (100 + wPct)) / 100),
    takeawayPercent: tPct,
    takeawayPrice: Math.round((basePrice * (100 + tPct)) / 100),
    installPercent: iPct,
    installPrice: Math.round((basePrice * (100 + iPct)) / 100),
    effortLevel: finalEffort,
    effortNote,
  };
}

/**
 * Derive rich motorcycle area, function, fitment, 3-tier pricing, and aliases for any spare part / product.
 */
export interface CompatibleMotorInput {
  name: string;
  brand?: { name?: string } | null;
  transmission?: { name?: string } | null;
  cc?: number;
}

export function getRichProductDetails(product: {
  name?: string;
  price?: number;
  category?: { name?: string } | string | null;
  description?: string | null;
  compatibleMotorcycles?: Array<CompatibleMotorInput>;
  aliases?: string[] | string | null;
  subCategory?: string | null;
  workshopPercent?: number | null;
  takeawayPercent?: number | null;
  installPercent?: number | null;
  effortLevel?: EffortLevel | string | null;
}): RichProductInfo {
  const name = (product?.name || "").toLowerCase();
  const catName =
    typeof product?.category === "string"
      ? product.category
      : product?.category?.name || "Umum";
  const catLower = catName.toLowerCase();

  const pricing = getProductPricingTiers(product);

  let motorArea = "Komponen Umum Kendaraan";
  let areaIcon = "⚙️";
  let areaBadgeClass = "bg-primary-light border-primary/30 text-primary";
  let placementDetail = "Dipasang sesuai posisi komponen standar pabrikan motor.";
  let functionSummary =
    product?.description ||
    "Menjaga performa, keamanan, dan keawetan komponen sepeda motor.";
  let serviceInterval = "Cek berkala setiap 4.000 km";
  let installTime = "15 – 30 menit";
  const installDifficulty = `${pricing.effortLevel} (+${pricing.installPercent}%)`;

  if (catLower.includes("oli") || name.includes("oli") || name.includes("pelumas")) {
    const isGardan = name.includes("gardan") || name.includes("gear");
    motorArea = isGardan
      ? "Area Transmisi Belakang (Bak Gardan Matic)"
      : "Area Mesin Utama (Bak Karter / Crankcase)";
    areaIcon = "💧";
    areaBadgeClass = "bg-amber-50 border-amber-300 text-amber-800";
    placementDetail = isGardan
      ? "Baut pengisian oli gardan di sisi kiri belakang CVT dekat as roda."
      : "Lubang pengisian oli mesin sebelah kanan/kiri blok mesin bawah.";
    functionSummary = isGardan
      ? "Melumasi roda gigi rasio gardan agar tarikan matic halus dan tidak berdengung."
      : "Melumasi piston, noken as, dan dinding silinder agar mesin dingin & awet.";
    serviceInterval = isGardan ? "Setiap 6.000 – 8.000 km" : "Setiap 2.000 – 3.000 km";
    installTime = "10 – 15 menit";
  } else if (
    catLower.includes("rem") ||
    catLower.includes("brake") ||
    name.includes("kampas") ||
    name.includes("rem") ||
    name.includes("cakram") ||
    name.includes("piringan")
  ) {
    const isRear = name.includes("belakang") || name.includes("tromol");
    motorArea = isRear
      ? "Sistem Pengereman Roda Belakang (Kaliper / Tromol)"
      : "Sistem Pengereman Roda Depan (Kaliper Cakram)";
    areaIcon = "🛑";
    areaBadgeClass = "bg-red-50 border-red-300 text-red-800";
    placementDetail = isRear
      ? "Terpasang pada rumah tromol / kaliper cakram as roda belakang."
      : "Terpasang di dalam kaliper rem depan menjepit piringan cakram.";
    functionSummary =
      "Mengubah gaya tekan tuas rem menjadi gesekan terkendali untuk menghentikan laju motor secara aman.";
    serviceInterval = "Cek setiap 4.000 km • Ganti tiap 8.000 – 12.000 km";
    installTime = "20 – 30 menit";
  } else if (catLower.includes("ban") || name.includes("ban")) {
    const isInner = name.includes("ban dalam");
    motorArea = isInner
      ? "Dalam Velg & Ban Luar (Karet Penahan Angin Roda)"
      : "Roda & Kaki-Kaki (Velg Depan / Belakang)";
    areaIcon = "⭕";
    areaBadgeClass = "bg-indigo-50 border-indigo-300 text-indigo-800";
    placementDetail = isInner
      ? "Dipasang di bagian dalam antara bibir ban luar dan rim velg, dengan pentil keluar ke lubang velg."
      : "Terpasang melingkari velg depan maupun belakang motor.";
    functionSummary = isInner
      ? "Menjaga tekanan angin roda motor ber-velg jari-jari / non-tubeless agar tetap stabil dan tidak gembos."
      : "Menjaga cengkeraman kuat ke aspal basah/kering, meredam getaran, dan menjaga stabilitas manuver.";
    serviceInterval = isInner ? "Ganti saat sobek, pentil bocor, atau terlalu banyak tambalan" : "Ganti saat ketebalan alur < 1 mm atau umur > 2 tahun";
    installTime = "20 – 35 menit";
  } else if (
    catLower.includes("listrik") ||
    name.includes("aki") ||
    name.includes("busi") ||
    name.includes("lampu") ||
    name.includes("bohlam") ||
    name.includes("relay")
  ) {
    if (name.includes("busi")) {
      motorArea = "Kepala Silinder Mesin (Sistem Pengapian)";
      placementDetail = "Dipasang pada drat kepala silinder terhubung dengan kop koil busi.";
      serviceInterval = "Setiap 6.000 – 8.000 km";
      installTime = "10 – 15 menit";
    } else if (name.includes("aki") || name.includes("accu")) {
      motorArea = "Box Aki (Bawah Jok / Dek Kaki Depan)";
      placementDetail = "Ditempatkan di kompartemen aki, terhubung ke terminal positif (+) & negatif (-).";
      serviceInterval = "Cek voltase tiap servis • Umur rata-rata 1.5 – 2.5 tahun";
      installTime = "15 menit";
    } else {
      motorArea = "Sistem Kelistrikan & Penerangan Motor";
      placementDetail = "Rumah lampu depan / stoplamp / modul kelistrikan bodi.";
      serviceInterval = "Cek berkala saat servis rutin";
      installTime = "15 – 25 menit";
    }
    areaIcon = "⚡";
    areaBadgeClass = "bg-yellow-50 border-yellow-300 text-yellow-800";
    functionSummary =
      product?.description ||
      "Menyuplai daya listrik stabil untuk starter, pengapian mesin, sensor injeksi, dan lampu penerangan.";
  } else if (
    catLower.includes("transmisi") ||
    catLower.includes("cvt") ||
    name.includes("cvt") ||
    name.includes("belt") ||
    name.includes("roller") ||
    name.includes("rantai") ||
    name.includes("gear") ||
    name.includes("kopling")
  ) {
    const isChain = name.includes("rantai") || name.includes("gear");
    motorArea = isChain
      ? "Penggerak Roda Belakang (Gear Depan – Rantai – Gear Belakang)"
      : "Area Bak CVT Kiri (Pulley Depan, V-Belt & Kopling Ganda)";
    areaIcon = "🔧";
    areaBadgeClass = "bg-violet-50 border-violet-300 text-violet-800";
    placementDetail = isChain
      ? "Menghubungkan as gir depan mesin ke gir roda belakang di sisi kiri swingarm."
      : "Di dalam bak CVT sebelah kiri motor matic (menghubungkan kruk as ke pulley belakang).";
    functionSummary =
      "Menyalurkan tenaga putar dari mesin ke roda belakang secara halus dan responsif tanpa selip.";
    serviceInterval = isChain ? "Lumas tiap 500 km • Ganti tiap 15.000 km" : "Servis CVT tiap 8.000 km • Ganti V-Belt tiap 24.000 km";
    installTime = pricing.effortLevel === "Sulit" ? "45 – 90 menit" : "30 – 45 menit";
  } else if (
    catLower.includes("mesin") ||
    name.includes("filter") ||
    name.includes("piston") ||
    name.includes("seher") ||
    name.includes("radiator") ||
    name.includes("water pump")
  ) {
    const isFilter = name.includes("filter");
    motorArea = isFilter
      ? "Box Saringan Udara / Intake (Sisi Kiri Atas CVT/Mesin)"
      : "Blok Silinder & Head Mesin (Komponen Dalam Mesin)";
    areaIcon = "🛠️";
    areaBadgeClass = "bg-emerald-50 border-emerald-300 text-emerald-800";
    placementDetail = isFilter
      ? "Terpasang di dalam kotak filter udara menuju throttle body / karburator."
      : "Berada di jantung mesin (blok silinder / kepala silinder) yang memerlukan pembongkaran presisi.";
    functionSummary = isFilter
      ? "Menyaring debu & kotoran udara agar pembakaran bersih dan tarikan motor tetap ringan/irit."
      : "Menjaga kompresi, sirkulasi pembakaran, dan kekuatan tenaga utama mesin.";
    serviceInterval = isFilter ? "Ganti setiap 12.000 – 16.000 km" : "Sesuai pemeriksaan kompresi / servis berat";
    installTime = isFilter ? "10 – 15 menit" : "2 – 4 jam";
  } else if (
    catLower.includes("suspensi") ||
    catLower.includes("kaki") ||
    name.includes("shock") ||
    name.includes("sok") ||
    name.includes("bearing")
  ) {
    motorArea = name.includes("bearing")
      ? "As Roda & Tromol Velg (Depan / Belakang)"
      : "Kaki-Kaki & Peredam Kejut (Shock Depan / Belakang)";
    areaIcon = "🔩";
    areaBadgeClass = "bg-cyan-50 border-cyan-300 text-cyan-800";
    placementDetail = name.includes("bearing")
      ? "Terpasang di dalam rumah hub tromol / velg yang menumpu as roda."
      : "Menopang sasis motor pada fork depan atau swingarm belakang.";
    functionSummary = name.includes("bearing")
      ? "Menjaga putaran roda tetap senter, enteng, dan tidak goyang saat kecepatan tinggi."
      : "Meredam guncangan jalan berlubang dan menjaga kestabilan motor saat menikung maupun berboncengan.";
    serviceInterval = "Cek setiap 8.000 km";
    installTime = pricing.effortLevel === "Sulit" ? "45 – 90 menit" : "30 – 45 menit";
  } else if (catLower.includes("body") || name.includes("spion") || name.includes("handgrip") || name.includes("visor") || name.includes("knalpot") || name.includes("kabel")) {
    motorArea = "Bodi Luar, Kokpit & Kontrol Setang Motor";
    areaIcon = "🏍️";
    areaBadgeClass = "bg-fuchsia-50 border-fuchsia-300 text-fuchsia-800";
    placementDetail = "Terpasang pada rangka luar, setang kemudi, atau knalpot motor.";
    functionSummary =
      "Melindungi komponen dalam serta menjaga kontrol, tampilan rapi, dan visibilitas berkendara.";
    serviceInterval = "Ganti bila retak, aus, atau kendur";
    installTime = "10 – 30 menit";
  }

  let compatibleMotors: RichProductInfo["compatibleMotors"] = [];
  if (Array.isArray(product?.compatibleMotorcycles) && product.compatibleMotorcycles.length > 0) {
    compatibleMotors = product.compatibleMotorcycles.map((m: CompatibleMotorInput) => ({
      name: m.brand?.name ? `${m.brand.name} ${m.name}` : m.name,
      brand: m.brand?.name,
      transmission: m.transmission?.name,
      cc: m.cc,
    }));
  } else {
    const words = name.split(/\s+/).filter((w) => w.length >= 3);
    const matchedPart = wizardSpareparts.find(
      (ws) =>
        ws.name.toLowerCase() === name ||
        words.some((w) => ws.name.toLowerCase().includes(w))
    );
    if (matchedPart) {
      compatibleMotors = matchedPart.motorcycleIds
        .map((id) => motorcycles.find((m: Motorcycle) => m.id === id))
        .filter((m): m is Motorcycle => Boolean(m))
        .map((m) => ({
          name: `${m.brand} ${m.name}`,
          brand: m.brand,
          transmission: m.transmission,
          cc: m.cc,
        }));
    }
  }

  return {
    ...pricing,
    motorArea,
    areaIcon,
    areaBadgeClass,
    placementDetail,
    functionSummary,
    serviceInterval,
    installTime,
    installDifficulty,
    compatibleMotors: compatibleMotors.slice(0, 8),
    retailPriceUmum: pricing.takeawayPrice,
    mitraPriceBengkel: pricing.workshopPrice,
  };
}
