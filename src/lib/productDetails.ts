import {
  motorcycles,
  wizardSpareparts,
  type Motorcycle,
} from "@/data/motorcycles";

export interface RichProductInfo {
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
 * Derive rich motorcycle area, function, fitment, and pricing specs for any spare part / product.
 */
export function getRichProductDetails(product: {
  name?: string;
  price?: number;
  category?: { name?: string } | string | null;
  description?: string | null;
  compatibleMotorcycles?: Array<any>;
}): RichProductInfo {
  const name = (product?.name || "").toLowerCase();
  const catName =
    typeof product?.category === "string"
      ? product.category
      : product?.category?.name || "Umum";
  const catLower = catName.toLowerCase();
  const basePrice = Number(product?.price || 0);

  let motorArea = "Komponen Umum Kendaraan";
  let areaIcon = "⚙️";
  let areaBadgeClass = "bg-primary-light border-primary/30 text-primary";
  let placementDetail = "Dipasang sesuai posisi komponen standar pabrikan motor.";
  let functionSummary =
    product?.description ||
    "Menjaga performa, keamanan, dan keawetan komponen sepeda motor.";
  let serviceInterval = "Cek berkala setiap 4.000 km";
  let installTime = "15 – 30 menit";
  let installDifficulty = "Ringan / Sedang";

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
    installDifficulty = "Ringan";
  } else if (
    catLower.includes("rem") ||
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
    installDifficulty = "Sedang";
  } else if (catLower.includes("ban") || name.includes("ban")) {
    motorArea = "Roda & Kaki-Kaki (Velg Depan / Belakang)";
    areaIcon = "⭕";
    areaBadgeClass = "bg-indigo-50 border-indigo-300 text-indigo-800";
    placementDetail = "Terpasang melingkari velg depan maupun belakang motor.";
    functionSummary =
      "Menjaga cengkeraman kuat ke aspal basah/kering, meredam getaran, dan menjaga stabilitas manuver.";
    serviceInterval = "Ganti saat ketebalan alur < 1 mm atau umur > 2 tahun";
    installTime = "20 – 35 menit";
    installDifficulty = "Sedang";
  } else if (
    catLower.includes("listrik") ||
    name.includes("aki") ||
    name.includes("busi") ||
    name.includes("lampu") ||
    name.includes("bohlam") ||
    name.includes("kiprok") ||
    name.includes("ecu") ||
    name.includes("cdi")
  ) {
    if (name.includes("busi")) {
      motorArea = "Kepala Silinder Mesin (Sistem Pengapian)";
      placementDetail = "Dipasang pada drat kepala silinder terhubung dengan kop koil busi.";
      serviceInterval = "Setiap 6.000 – 8.000 km";
      installTime = "10 – 15 menit";
      installDifficulty = "Ringan";
    } else if (name.includes("aki") || name.includes("accu") || name.includes("battery")) {
      motorArea = "Box Aki (Bawah Jok / Dek Kaki Depan)";
      placementDetail = "Ditempatkan di kompartemen aki, terhubung ke terminal positif (+) & negatif (-).";
      serviceInterval = "Cek voltase tiap servis • Umur rata-rata 1.5 – 2.5 tahun";
      installTime = "15 menit";
      installDifficulty = "Ringan";
    } else {
      motorArea = "Sistem Kelistrikan & Penerangan Motor";
      placementDetail = "Rumah lampu depan / stoplamp / modul kelistrikan bodi.";
      serviceInterval = "Cek berkala saat servis rutin";
      installTime = "15 – 25 menit";
      installDifficulty = "Ringan / Sedang";
    }
    areaIcon = "⚡";
    areaBadgeClass = "bg-yellow-50 border-yellow-300 text-yellow-800";
    functionSummary =
      product?.description ||
      "Menyuplai daya listrik stabil untuk starter, pengapian mesin, sensor injeksi, dan lampu penerangan.";
  } else if (
    catLower.includes("transmisi") ||
    name.includes("cvt") ||
    name.includes("belt") ||
    name.includes("roller") ||
    name.includes("rantai") ||
    name.includes("gear") ||
    name.includes("kopling")
  ) {
    const isChain = name.includes("rantai") || name.includes("gear") || name.includes("gir");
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
    installTime = "30 – 45 menit";
    installDifficulty = "Sedang";
  } else if (
    catLower.includes("mesin") ||
    name.includes("filter") ||
    name.includes("piston") ||
    name.includes("seher") ||
    name.includes("klep") ||
    name.includes("paking") ||
    name.includes("radiator")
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
    installDifficulty = isFilter ? "Ringan" : "Sulit (Bongkar Mesin)";
  } else if (catLower.includes("suspensi") || name.includes("shock") || name.includes("sok")) {
    motorArea = "Kaki-Kaki & Peredam Kejut (Shock Depan / Belakang)";
    areaIcon = "🔩";
    areaBadgeClass = "bg-cyan-50 border-cyan-300 text-cyan-800";
    placementDetail = "Menopang sasis motor pada fork depan atau swingarm belakang.";
    functionSummary =
      "Meredam guncangan jalan berlubang dan menjaga kestabilan motor saat menikung maupun berboncengan.";
    serviceInterval = "Cek kebocoran seal oli tiap 10.000 km";
    installTime = "30 – 45 menit";
    installDifficulty = "Sedang";
  } else if (catLower.includes("body") || name.includes("spion") || name.includes("lampu") || name.includes("cover")) {
    motorArea = "Bodi Luar, Kokpit & Eksterior Motor";
    areaIcon = "🏍️";
    areaBadgeClass = "bg-fuchsia-50 border-fuchsia-300 text-fuchsia-800";
    placementDetail = "Terpasang pada rangka luar, setang kemudi, atau panel dek motor.";
    functionSummary =
      "Melindungi komponen dalam serta menjaga tampilan rapi dan visibilitas berkendara.";
    serviceInterval = "Ganti bila retak, kusam, atau longgar";
    installTime = "10 – 20 menit";
    installDifficulty = "Ringan";
  }

  // Resolve compatible motorcycles from DB relation first, then enrich from local wizard catalog if empty
  let compatibleMotors: RichProductInfo["compatibleMotors"] = [];
  if (Array.isArray(product?.compatibleMotorcycles) && product.compatibleMotorcycles.length > 0) {
    compatibleMotors = product.compatibleMotorcycles.map((m: any) => ({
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
    motorArea,
    areaIcon,
    areaBadgeClass,
    placementDetail,
    functionSummary,
    serviceInterval,
    installTime,
    installDifficulty,
    compatibleMotors: compatibleMotors.slice(0, 8),
    retailPriceUmum: Math.round(basePrice * 1.2),
    mitraPriceBengkel: Math.round(basePrice * 1.1),
  };
}
