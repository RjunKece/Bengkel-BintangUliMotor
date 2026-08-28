export interface ServiceType {
  id: string;
  name: string;
  price: number;
  duration: string;
  description: string;
  includes: string[];
}

export const serviceTypes: ServiceType[] = [
  {
    id: "svc-001",
    name: "Service Ringan",
    price: 50000,
    duration: "30-45 menit",
    description:
      "Perawatan rutin untuk menjaga performa motor tetap prima. Cocok dilakukan setiap 2.000 km.",
    includes: [
      "Ganti oli mesin",
      "Cek & setel rem",
      "Cek rantai / V-Belt",
      "Cek tekanan ban",
      "Pembersihan filter udara",
    ],
  },
  {
    id: "svc-002",
    name: "Service Besar",
    price: 150000,
    duration: "1-2 jam",
    description:
      "Perawatan menyeluruh untuk motor yang sudah lama tidak diservis atau setelah 10.000 km pemakaian.",
    includes: [
      "Semua item Service Ringan",
      "Ganti busi",
      "Tune up mesin",
      "Cek sistem kelistrikan",
      "Setel klep (jika diperlukan)",
      "Pelumasan kabel & engsel",
    ],
  },
  {
    id: "svc-003",
    name: "Ganti Oli",
    price: 35000,
    duration: "15-20 menit",
    description:
      "Penggantian oli mesin saja tanpa servis tambahan. Harga belum termasuk oli.",
    includes: [
      "Kuras oli lama",
      "Pembersihan saringan oli",
      "Isi oli baru (oli dibeli terpisah)",
    ],
  },
  {
    id: "svc-004",
    name: "Service Injeksi",
    price: 75000,
    duration: "45-60 menit",
    description:
      "Pembersihan dan kalibrasi sistem injeksi untuk motor FI. Mengembalikan performa dan efisiensi bahan bakar.",
    includes: [
      "Cleaning throttle body",
      "Cleaning injector",
      "Reset ECU",
      "Cek sensor-sensor",
      "Test ride & evaluasi",
    ],
  },
  {
    id: "svc-005",
    name: "Ganti Ban",
    price: 25000,
    duration: "20-30 menit",
    description:
      "Jasa pemasangan ban baru. Harga per ban, belum termasuk ban.",
    includes: [
      "Lepas ban lama",
      "Pasang ban baru",
      "Balancing (jika tubeless)",
      "Cek tekanan angin",
    ],
  },
  {
    id: "svc-006",
    name: "Tune Up Mesin",
    price: 100000,
    duration: "45-60 menit",
    description:
      "Optimasi performa mesin secara menyeluruh. Ideal sebelum perjalanan jauh.",
    includes: [
      "Setel karburator / throttle body",
      "Setel klep",
      "Cek kompresi mesin",
      "Ganti busi",
      "Cek timing pengapian",
      "Test ride & evaluasi",
    ],
  },
];

/** Motor types for booking form dropdown */
export const motorTypes = [
  "Honda Beat",
  "Honda Vario 125",
  "Honda Vario 160",
  "Honda Scoopy",
  "Honda PCX 160",
  "Honda ADV 160",
  "Honda CRF 150L",
  "Honda CB150R",
  "Honda CBR 150R",
  "Honda Supra X 125",
  "Yamaha NMAX 155",
  "Yamaha Aerox 155",
  "Yamaha Mio",
  "Yamaha Fazzio",
  "Yamaha R15",
  "Yamaha MT-15",
  "Yamaha XSR 155",
  "Yamaha Vixion",
  "Suzuki Satria F150",
  "Suzuki Nex Crossover",
  "Kawasaki Ninja 250",
  "Kawasaki KLX 150",
  "Lainnya",
];
