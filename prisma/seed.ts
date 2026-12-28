import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { getWeekBounds, calculatePerformanceLines } from '../src/lib/performanceLedger';
import { getCompleteCatalog } from '../src/data/catalogSpareparts';
import { getProductPricingTiers } from '../src/lib/productDetails';

const prisma = new PrismaClient();

async function ensureUser(data: {
  name: string;
  phone: string;
  email: string;
  passwordPlain: string;
  role: string;
  address?: string;
}) {
  const existing = await prisma.user.findUnique({ where: { phone: data.phone } });
  if (existing) return existing;

  const password = await bcrypt.hash(data.passwordPlain, 10);
  return prisma.user.create({
    data: {
      name: data.name,
      phone: data.phone,
      email: data.email,
      password,
      role: data.role,
      profile: data.address ? { create: { address: data.address } } : undefined,
    },
  });
}

async function main() {
  console.log('Memasukkan data dummy lengkap untuk Blackbox Testing...');

  // 1. Ensure Demo Users (all 4 roles)
  const admin = await ensureUser({
    name: 'Super Admin',
    phone: '081234567890',
    email: 'admin@bintangujimotor.com',
    passwordPlain: 'admin123',
    role: 'admin',
    address: 'Jl. Sisingamangaraja, Balige, Toba',
  });

  const cashier = await ensureUser({
    name: 'Kasir Meja Depan',
    phone: '081333333333',
    email: 'kasir@bintangujimotor.com',
    passwordPlain: 'cashier123',
    role: 'cashier',
    address: 'Meja Kasir Bengkel Bintang Uli Motor',
  });

  const workerAndi = await ensureUser({
    name: 'Andi Mekanik',
    phone: '081111111111',
    email: 'andi@bintangujimotor.com',
    passwordPlain: 'worker123',
    role: 'worker',
    address: 'Balige, Sumatera Utara',
  });

  const workerRiko = await ensureUser({
    name: 'Riko Mekanik',
    phone: '081444444444',
    email: 'riko@bintangujimotor.com',
    passwordPlain: 'worker123',
    role: 'worker',
    address: 'Porsea, Sumatera Utara',
  });

  const buyerBudi = await ensureUser({
    name: 'Budi Santoso',
    phone: '082222222222',
    email: 'budi@example.com',
    passwordPlain: 'buyer123',
    role: 'buyer',
    address: 'Jl. Patuan Nagari No. 18, Balige',
  });

  const buyerSiti = await ensureUser({
    name: 'Siti Rahma',
    phone: '082333333333',
    email: 'siti@example.com',
    passwordPlain: 'buyer123',
    role: 'buyer',
    address: 'Tambunan, Balige',
  });

  // 2. Transmissions & Brands & Motorcycles
  const matic = await prisma.transmission.upsert({
    where: { name: 'Matic' },
    update: {},
    create: { name: 'Matic' },
  });
  const manual = await prisma.transmission.upsert({
    where: { name: 'Manual' },
    update: {},
    create: { name: 'Manual' },
  });

  const brandNames = ['Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'Vespa'];
  const brandMap: Record<string, any> = {};
  for (const bName of brandNames) {
    const b = await prisma.brand.upsert({
      where: { name: bName },
      update: {},
      create: {
        name: bName,
        transmissions: {
          connect:
            bName === 'Vespa'
              ? [{ id: matic.id }]
              : bName === 'Kawasaki'
              ? [{ id: manual.id }]
              : [{ id: matic.id }, { id: manual.id }],
        },
      },
    });
    brandMap[bName] = b;
  }

  const motoDefs = [
    { name: 'Beat', brand: 'Honda', trans: matic.id },
    { name: 'Vario 125', brand: 'Honda', trans: matic.id },
    { name: 'Vario 160', brand: 'Honda', trans: matic.id },
    { name: 'Scoopy', brand: 'Honda', trans: matic.id },
    { name: 'PCX 160', brand: 'Honda', trans: matic.id },
    { name: 'Supra X 125', brand: 'Honda', trans: manual.id },
    { name: 'NMAX 155', brand: 'Yamaha', trans: matic.id },
    { name: 'Aerox 155', brand: 'Yamaha', trans: matic.id },
    { name: 'Mio M3', brand: 'Yamaha', trans: matic.id },
    { name: 'Satria F150 FI', brand: 'Suzuki', trans: manual.id },
    { name: 'KLX 150', brand: 'Kawasaki', trans: manual.id },
    { name: 'Sprint 150', brand: 'Vespa', trans: matic.id },
  ];

  const motoMap: Record<string, any> = {};
  for (const m of motoDefs) {
    let existingMoto = await prisma.motorcycle.findFirst({
      where: { name: m.name, brandId: brandMap[m.brand].id },
    });
    if (!existingMoto) {
      existingMoto = await prisma.motorcycle.create({
        data: {
          name: m.name,
          brandId: brandMap[m.brand].id,
          transmissionId: m.trans,
        },
      });
    }
    motoMap[m.name] = existingMoto;
  }

  // 3. Categories
  const categoryDefs = [
    'Oli Mesin',
    'Brake Pad',
    'CVT & V-Belt',
    'Kelistrikan',
    'Ban & Kaki-Kaki',
    'Sparepart Umum',
  ];
  const catMap: Record<string, any> = {};
  for (const cName of categoryDefs) {
    catMap[cName] = await prisma.category.upsert({
      where: { name: cName },
      update: {},
      create: { name: cName },
    });
  }

  // 4. Products (Healthy Stock, Low Stock <= minimumStock, and Empty Stock = 0)
  const productDefs = [
    {
      sku: 'OLI-MPX2-800',
      name: 'Oli MPX 2 800ml (Honda Matic)',
      description: 'Oli resmi AHM untuk motor matic Honda Beat, Vario, Scoopy',
      price: 55000,
      stock: 24,
      minimumStock: 6,
      category: 'Oli Mesin',
      motos: ['Beat', 'Vario 125', 'Vario 160', 'Scoopy'],
    },
    {
      sku: 'OLI-YML-800',
      name: 'Oli Yamalube Power Matic 800ml',
      description: 'Oli resmi Yamaha untuk NMAX, Aerox, Mio M3',
      price: 58000,
      stock: 4, // Menipis
      minimumStock: 6,
      category: 'Oli Mesin',
      motos: ['NMAX 155', 'Aerox 155', 'Mio M3'],
    },
    {
      sku: 'OLI-SHELL-AX7',
      name: 'Shell Advance AX7 Scooter 10W-40',
      description: 'Oli sintetis tarikan ringan dan mesin lebih adem',
      price: 68000,
      stock: 18,
      minimumStock: 5,
      category: 'Oli Mesin',
      motos: ['Vario 160', 'PCX 160', 'NMAX 155', 'Sprint 150'],
    },
    {
      sku: 'VBLT-K0J',
      name: 'V-Belt K0J Original Honda',
      description: 'Sabuk CVT Original Honda Beat / Scoopy / Genio',
      price: 135000,
      stock: 0, // Habis untuk testing stok kosong
      minimumStock: 3,
      category: 'CVT & V-Belt',
      motos: ['Beat', 'Scoopy'],
    },
    {
      sku: 'CVT-ROLL-VARIO',
      name: 'Roller CVT Daytona 13gr (1 Set)',
      description: 'Roller racing awet dan anti peyang untuk tarikan responsif',
      price: 85000,
      stock: 3, // Menipis
      minimumStock: 5,
      category: 'CVT & V-Belt',
      motos: ['Vario 125', 'Vario 160', 'PCX 160'],
    },
    {
      sku: 'BRK-NMAX-R',
      name: 'Kampas Rem Belakang NMAX Original',
      description: 'Kampas rem cakram belakang pakem dan tidak berdecit',
      price: 65000,
      stock: 15,
      minimumStock: 5,
      category: 'Brake Pad',
      motos: ['NMAX 155', 'Aerox 155'],
    },
    {
      sku: 'BRK-BEAT-F',
      name: 'Kampas Rem Depan Honda Beat / Vario',
      description: 'Kampas rem cakram depan asli AHM',
      price: 52000,
      stock: 2, // Menipis
      minimumStock: 5,
      category: 'Brake Pad',
      motos: ['Beat', 'Vario 125', 'Scoopy'],
    },
    {
      sku: 'ELC-BSI-NGK',
      name: 'Busi NGK CPR9EA-9 Standar Injeksi',
      description: 'Busi pengapian stabil, mudah distarter pagi hari',
      price: 28000,
      stock: 30,
      minimumStock: 10,
      category: 'Kelistrikan',
      motos: ['Beat', 'Vario 125', 'NMAX 155', 'Supra X 125'],
    },
    {
      sku: 'ELC-AKI-GS5',
      name: 'Aki Kering GS Astra GTZ5S 12V',
      description: 'Aki bebas perawatan untuk matic injeksi Honda & Yamaha',
      price: 235000,
      stock: 0, // Habis
      minimumStock: 2,
      category: 'Kelistrikan',
      motos: ['Beat', 'Vario 125', 'Scoopy', 'Mio M3'],
    },
    {
      sku: 'TIR-FDR-90',
      name: 'Ban Tubeless FDR Sport XR 90/80-14',
      description: 'Ban harian anti licin saat hujan, compound awet',
      price: 245000,
      stock: 6,
      minimumStock: 3,
      category: 'Ban & Kaki-Kaki',
      motos: ['Beat', 'Vario 125', 'Mio M3'],
    },
  ];

  const prodMap: Record<string, any> = {};
  for (const p of productDefs) {
    const tiers = getProductPricingTiers({
      name: p.name,
      price: p.price,
      category: p.category,
    });
    const existing = await prisma.product.findUnique({ where: { sku: p.sku } });
    if (existing) {
      if (!existing.subCategory) {
        prodMap[p.sku] = await prisma.product.update({
          where: { id: existing.id },
          data: {
            subCategory: tiers.subCategory,
            aliases: JSON.stringify(tiers.aliases),
            realCompatibility: p.motos.join(', '),
            workshopPercent: tiers.workshopPercent,
            takeawayPercent: tiers.takeawayPercent,
            installPercent: tiers.installPercent,
            effortLevel: tiers.effortLevel,
            effortNote: tiers.effortNote,
          },
        });
      } else {
        prodMap[p.sku] = existing;
      }
    } else {
      prodMap[p.sku] = await prisma.product.create({
        data: {
          name: p.name,
          description: p.description,
          price: p.price,
          stock: p.stock,
          minimumStock: p.minimumStock,
          sku: p.sku,
          isActive: true,
          subCategory: tiers.subCategory,
          aliases: JSON.stringify(tiers.aliases),
          realCompatibility: p.motos.join(', '),
          workshopPercent: tiers.workshopPercent,
          takeawayPercent: tiers.takeawayPercent,
          installPercent: tiers.installPercent,
          effortLevel: tiers.effortLevel,
          effortNote: tiers.effortNote,
          categoryId: catMap[p.category].id,
          compatibleMotorcycles: {
            connect: p.motos.map((mName) => ({ id: motoMap[mName].id })),
          },
        },
      });
    }
  }

  // Sync full workshop catalog (Oli, Ban Dalam, Ban Luar, Rem, Kelistrikan, CVT, Mesin, Suspensi, Bodi) into DB
  const fullCatalog = getCompleteCatalog();
  for (const item of fullCatalog) {
    const catRecord = await prisma.category.upsert({
      where: { name: item.subCategory },
      update: {},
      create: { name: item.subCategory },
    });
    const sku = item.id.toUpperCase();
    const existingItem = await prisma.product.findUnique({ where: { sku } });
    if (!existingItem) {
      await prisma.product.create({
        data: {
          sku,
          name: `${item.name} (${item.brand})`,
          description: item.description,
          price: item.basePrice,
          stock: item.inStock ? 14 : 0,
          minimumStock: 3,
          isActive: true,
          subCategory: item.subCategory,
          aliases: JSON.stringify(item.aliases),
          realCompatibility: item.realCompatibility,
          workshopPercent: item.workshopPercent,
          takeawayPercent: item.takeawayPercent,
          installPercent: item.installPercent,
          effortLevel: item.effortLevel,
          effortNote: item.effortNote,
          categoryId: catRecord.id,
        },
      });
    } else if (!existingItem.subCategory || !existingItem.aliases) {
      await prisma.product.update({
        where: { id: existingItem.id },
        data: {
          subCategory: item.subCategory,
          aliases: JSON.stringify(item.aliases),
          realCompatibility: item.realCompatibility,
          workshopPercent: item.workshopPercent,
          takeawayPercent: item.takeawayPercent,
          installPercent: item.installPercent,
          effortLevel: item.effortLevel,
          effortNote: item.effortNote,
        },
      });
    }
  }

  // Only insert transactional dummy sets if bookings/workLogs/reports are empty (avoid duplicate runs)
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
  const daysAhead = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  // 5. Orders across all statuses (pending, confirmed, processing, ready, completed, cancelled)
  const existingOrdersCount = await prisma.order.count({ where: { customerId: buyerBudi.id } });
  if (existingOrdersCount < 4) {
    await prisma.order.create({
      data: {
        customerId: buyerBudi.id,
        customerName: buyerBudi.name,
        customerPhone: buyerBudi.phone,
        status: 'pending',
        total: 83000,
        createdAt: now,
        items: {
          create: [
            { productId: prodMap['OLI-MPX2-800'].id, quantity: 1, unitPrice: 55000 },
            { productId: prodMap['ELC-BSI-NGK'].id, quantity: 1, unitPrice: 28000 },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        customerId: buyerBudi.id,
        customerName: buyerBudi.name,
        customerPhone: buyerBudi.phone,
        status: 'ready',
        total: 150000,
        createdAt: daysAgo(1),
        items: {
          create: [
            { productId: prodMap['CVT-ROLL-VARIO'].id, quantity: 1, unitPrice: 85000 },
            { productId: prodMap['BRK-NMAX-R'].id, quantity: 1, unitPrice: 65000 },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        customerId: buyerBudi.id,
        customerName: buyerBudi.name,
        customerPhone: buyerBudi.phone,
        status: 'processing',
        total: 52000,
        createdAt: daysAgo(2),
        items: {
          create: [{ productId: prodMap['BRK-BEAT-F'].id, quantity: 1, unitPrice: 52000 }],
        },
      },
    });

    await prisma.order.create({
      data: {
        customerId: buyerSiti.id,
        customerName: buyerSiti.name,
        customerPhone: buyerSiti.phone,
        status: 'completed',
        total: 245000,
        createdAt: daysAgo(3),
        items: {
          create: [{ productId: prodMap['TIR-FDR-90'].id, quantity: 1, unitPrice: 245000 }],
        },
      },
    });

    // Walk-in Order created today for Dashboard revenue
    await prisma.order.create({
      data: {
        customerId: null,
        customerName: 'Pak Marulitua (Walk-In)',
        customerPhone: '081277778888',
        status: 'completed',
        total: 126000,
        createdAt: now,
        items: {
          create: [
            { productId: prodMap['OLI-YML-800'].id, quantity: 1, unitPrice: 58000 },
            { productId: prodMap['OLI-SHELL-AX7'].id, quantity: 1, unitPrice: 68000 },
          ],
        },
      },
    });
  }

  // 6. Bookings across all statuses
  if ((await prisma.booking.count()) === 0) {
    const b1 = await prisma.booking.create({
      data: {
        customerId: buyerBudi.id,
        customerName: buyerBudi.name,
        customerPhone: buyerBudi.phone,
        vehicle: 'Honda Vario 160 (2023)',
        date: now,
        time: '10:00',
        serviceType: 'Servis Rutin & Ganti Oli',
        complaint: 'Tarikan awal agak gredek saat macet dan suara mesin kasar.',
        status: 'requested',
      },
    });

    const b2 = await prisma.booking.create({
      data: {
        customerId: buyerSiti.id,
        customerName: buyerSiti.name,
        customerPhone: buyerSiti.phone,
        vehicle: 'Honda Beat Street (2022)',
        date: now,
        time: '13:30',
        serviceType: 'Cek Rem & Kelistrikan',
        complaint: 'Rem depan berdecit dan lampu sein kadang berkedip cepat.',
        status: 'confirmed',
        workerId: workerAndi.id,
      },
    });

    const b3 = await prisma.booking.create({
      data: {
        customerId: buyerBudi.id,
        customerName: buyerBudi.name,
        customerPhone: buyerBudi.phone,
        vehicle: 'Yamaha NMAX 155 (2024)',
        date: now,
        time: '14:30',
        serviceType: 'Servis CVT Lengkap + Tune Up',
        complaint: 'Kilometer sudah tembus 12.000 KM, minta bersihkan ruang CVT.',
        status: 'in_progress',
        workerId: workerAndi.id,
      },
    });

    const b4 = await prisma.booking.create({
      data: {
        customerId: buyerSiti.id,
        customerName: buyerSiti.name,
        customerPhone: buyerSiti.phone,
        vehicle: 'Yamaha Aerox 155',
        date: daysAgo(2),
        time: '09:30',
        serviceType: 'Ganti Oli & Busi',
        complaint: 'Ganti oli rutin bulanan.',
        status: 'completed',
        workerId: workerRiko.id,
      },
    });

    await prisma.booking.create({
      data: {
        customerId: null,
        customerName: 'Bang Hotman (Tamu)',
        customerPhone: '085299991111',
        vehicle: 'Kawasaki KLX 150',
        date: daysAhead(1),
        time: '11:00',
        serviceType: 'Setel Rantai & Tune Up',
        complaint: 'Rantai kendor dan karburator brebet di rpm tinggi.',
        status: 'requested',
      },
    });

    // 7. WorkLogs (all 4 statuses: draft, submitted, validated, rejected)
    await prisma.workLog.create({
      data: {
        workerId: workerAndi.id,
        bookingId: b3.id,
        date: now,
        workType: 'Servis CVT Lengkap',
        customerName: buyerBudi.name,
        vehicleName: 'Yamaha NMAX 155 (2024)',
        description: 'Bongkar cover CVT, bersihkan mangkok kopling dan pulley, ganti oli Yamalube Matic.',
        partsUsed: 'Oli Yamalube Matic 800ml, Gemuk CVT',
        duration: 45,
        source: 'online',
        status: 'submitted',
      },
    });

    await prisma.workLog.create({
      data: {
        workerId: workerAndi.id,
        date: now,
        workType: 'Ganti Kampas Rem Depan / Belakang',
        customerName: 'Ibu Lasma (Walk-in)',
        vehicleName: 'Honda Scoopy 2021',
        description: 'Ganti kampas rem depan karena sudah tipis menyentuh piringan, setel master rem.',
        partsUsed: 'Kampas Rem Depan Honda Beat / Vario',
        duration: 20,
        source: 'offline',
        status: 'draft',
      },
    });

    await prisma.workLog.create({
      data: {
        workerId: workerRiko.id,
        bookingId: b4.id,
        date: daysAgo(2),
        workType: 'Ganti Oli Mesin & Gardan',
        customerName: buyerSiti.name,
        vehicleName: 'Yamaha Aerox 155',
        description: 'Kuras oli mesin lama, ganti oli Shell AX7 dan busi NGK baru, test drive aman.',
        partsUsed: 'Shell Advance AX7 Scooter 10W-40, Busi NGK CPR9EA-9',
        duration: 25,
        source: 'online',
        status: 'validated',
      },
    });

    await prisma.workLog.create({
      data: {
        workerId: workerAndi.id,
        date: daysAgo(1),
        workType: 'Tune Up Injeksi & Throttle Body',
        customerName: 'Pak Dedi (Walk-in)',
        vehicleName: 'Honda Vario 125',
        description: 'Pembersihan throttle body & ganti busi.',
        partsUsed: 'Busi NGK',
        duration: 40,
        source: 'offline',
        status: 'rejected',
        rejectReason: 'Harap tuliskan nama lengkap kode busi dan apakah pakai cairan injector cleaner.',
      },
    });

    void b1;
    void b2;
  }

  // 8. Worker Operational Reports
  if ((await prisma.report.count()) === 0) {
    await prisma.report.create({
      data: {
        workerId: workerAndi.id,
        category: 'Stok Sparepart Habis',
        title: 'V-Belt K0J Honda Beat Habis di Rak',
        description: 'Sudah 2 motor Beat masuk hari ini minta ganti V-Belt K0J tapi stok di rak kasir kosong.',
        priority: 'urgent',
        status: 'new',
      },
    });

    await prisma.report.create({
      data: {
        workerId: workerRiko.id,
        category: 'Fasilitas & Mesin Bengkel',
        title: 'Selang Angin Kompresor Pit 2 Agak Rembes',
        description: 'Klem sambungan selang angin di Pit 2 mulai longgar saat pengisian angin ban.',
        priority: 'high',
        status: 'reviewing',
        reviewerId: admin.id,
      },
    });

    await prisma.report.create({
      data: {
        workerId: workerAndi.id,
        category: 'Kunci & Peralatan Bengkel',
        title: 'Kunci T-8 Bengkel Sudah Aus',
        description: 'Perlu pengadaan kunci T ukuran 8mm baru merek Tekiro agar baut CVT tidak slek.',
        priority: 'medium',
        status: 'resolved',
        reviewerId: admin.id,
      },
    });
  }

  // 9. Purchase Plans (Pengadaan)
  if ((await prisma.purchasePlan.count()) === 0) {
    await prisma.purchasePlan.create({
      data: {
        adminId: admin.id,
        batchCode: 'PO-202612-01',
        date: now,
        supplier: 'Distributor Resmi AHM Medan',
        status: 'ordered',
        priority: 'urgent',
        totalEstimated: 1320000,
        notes: 'Prioritas belanja minggu ini untuk V-Belt & Aki Kering.',
        items: {
          create: [
            {
              productId: prodMap['VBL-K0J-ORI']?.id,
              name: 'V-Belt K0J Original Honda',
              quantity: 5,
              estimatedPrice: 110000,
              type: 'admin_purchase',
            },
            {
              productId: prodMap['AKI-GS-GTZ5S']?.id,
              name: 'Aki Kering GS Astra GTZ5S',
              quantity: 4,
              estimatedPrice: 192500,
              type: 'admin_purchase',
            },
          ],
        },
      },
    });

    await prisma.purchasePlan.create({
      data: {
        adminId: admin.id,
        batchCode: 'PO-202612-00',
        date: daysAgo(4),
        supplier: 'Agen Oli Toba Jaya',
        status: 'received',
        priority: 'normal',
        totalEstimated: 1150000,
        notes: 'Stok oli matic bulanan sudah masuk gudang dan disusun.',
        receivedAt: daysAgo(3),
        items: {
          create: [
            {
              productId: prodMap['OLI-MPX2-800']?.id,
              name: 'Oli MPX 2 800ml (1 Dus / 24 btl)',
              quantity: 24,
              receivedQuantity: 24,
              estimatedPrice: 47900,
              type: 'supplier_order',
            },
          ],
        },
      },
    });
  }

  // Sync realistic initial stockInspectionStatus on demo products
  if (prodMap['VBL-K0J-ORI']) {
    await prisma.product.update({
      where: { id: prodMap['VBL-K0J-ORI'].id },
      data: { stockInspectionStatus: 'ordered', orderedQuantity: 5, lastInspectedAt: daysAgo(1) },
    });
  }
  if (prodMap['AKI-GS-GTZ5S']) {
    await prisma.product.update({
      where: { id: prodMap['AKI-GS-GTZ5S'].id },
      data: { stockInspectionStatus: 'ordered', orderedQuantity: 4, lastInspectedAt: daysAgo(1) },
    });
  }
  if (prodMap['OLI-MPX2-800']) {
    await prisma.product.update({
      where: { id: prodMap['OLI-MPX2-800'].id },
      data: { stockInspectionStatus: 'checked_ok', orderedQuantity: 0, lastInspectedAt: daysAgo(1) },
    });
  }

  // 10. Customer Feedback (Fitur Baru)
  if ((await prisma.customerFeedback.count()) === 0) {
    await prisma.customerFeedback.create({
      data: {
        customerId: buyerBudi.id,
        customerName: buyerBudi.name,
        customerPhone: buyerBudi.phone,
        category: 'Kualitas Servis Mekanik',
        rating: 5,
        message: 'Pengerjaan servis CVT oleh Bang Andi sangat teliti, motor Vario saya sekarang tidak gredek lagi dan ruang tunggu bersih!',
        status: 'replied',
        adminReply: 'Terima kasih banyak Pak Budi atas kepercayaannya pada Bengkel Bintang Uli Motor. Ditunggu servis berkala berikutnya!',
        repliedById: admin.id,
        repliedAt: daysAgo(1),
      },
    });

    await prisma.customerFeedback.create({
      data: {
        customerId: buyerSiti.id,
        customerName: buyerSiti.name,
        customerPhone: buyerSiti.phone,
        category: 'Ketersediaan Onderdil',
        rating: 4,
        message: 'Pelayanan kasir cepat dan ramah, hanya saja kemarin aki kering GS Astra sedang kosong. Semoga minggu ini sudah tersedia lagi ya Pak.',
        status: 'new',
      },
    });

    await prisma.customerFeedback.create({
      data: {
        customerId: buyerBudi.id,
        customerName: buyerBudi.name,
        customerPhone: buyerBudi.phone,
        category: 'Saran & Masukan Website',
        rating: 5,
        message: 'Fitur cek kecocokan sparepart berdasarkan keluhan motor di website sangat membantu orang awam seperti saya.',
        status: 'new',
      },
    });
  }

  // 11. Cashier Stock Reports -> Admin Confirmation (Fitur Baru)
  if ((await prisma.stockReport.count()) === 0) {
    await prisma.stockReport.create({
      data: {
        productId: prodMap['BRK-BEAT-F'].id,
        cashierId: cashier.id,
        reportedStatus: 'empty',
        reportedStock: 0,
        notes: 'Di sistem tertulis 2 pcs, tapi di rak depan baru saja habis terpasang ke motor pelanggan walk-in.',
        status: 'pending',
      },
    });

    await prisma.stockReport.create({
      data: {
        productId: prodMap['OLI-YML-800'].id,
        cashierId: cashier.id,
        reportedStatus: 'low',
        reportedStock: 3,
        notes: 'Sisa fisik di etalase depan tinggal 3 botol saja Pak.',
        status: 'pending',
      },
    });

    await prisma.stockReport.create({
      data: {
        productId: prodMap['OLI-MPX2-800'].id,
        cashierId: cashier.id,
        reportedStatus: 'available',
        reportedStock: 24,
        notes: 'Stok dus baru sudah disusun di rak etalase depan.',
        status: 'confirmed',
        reviewedById: admin.id,
        adminNote: 'Sudah dicek dan disesuaikan jumlah stok gudang.',
        reviewedAt: daysAgo(1),
      },
    });
  }

  // 12. Role-targeted Notifications
  if ((await prisma.notification.count()) < 16) {
    await prisma.notification.createMany({
      data: [
        {
          recipientId: cashier.id,
          type: 'NEW_ORDER',
          title: 'Pesanan Baru Online (#PENDING)',
          message: 'Budi Santoso memesan Oli MPX 2 & Busi NGK senilai Rp 83.000.',
          targetUrl: '/dashboard/cashier/orders',
          priority: 'normal',
        },
        {
          recipientId: cashier.id,
          type: 'WORK_SUBMITTED',
          title: 'Log Kerja Siap Ditagih (NMAX 155)',
          message: 'Andi Mekanik menyelesaikan Servis CVT Lengkap — siap diverifikasi di kasir.',
          targetUrl: '/dashboard/cashier/validation',
          priority: 'high',
        },
        {
          recipientId: workerAndi.id,
          type: 'BOOKING_ASSIGNED',
          title: 'Tugas Servis Baru dari Kasir: Honda Beat Street',
          message: 'Kasir menugaskan Anda menangani keluhan rem berdecit & sein.',
          targetUrl: '/dashboard/worker/bookings',
          priority: 'high',
        },
        {
          recipientId: admin.id,
          type: 'CASHIER_STOCK_REPORT',
          title: 'Info Stok Kasir: Kampas Rem Depan Beat (HABIS)',
          message: 'Kasir melaporkan stok fisik Kampas Rem Depan Beat = 0 pcs. Mohon konfirmasi & edit stok.',
          targetUrl: '/dashboard/admin/inventory',
          priority: 'high',
        },
        {
          recipientId: admin.id,
          type: 'CUSTOMER_FEEDBACK',
          title: 'Masukan Pelanggan (4★) dari Siti Rahma',
          message: 'Pelayanan kasir cepat, usul stok aki kering GS Astra diperbanyak.',
          targetUrl: '/dashboard/admin/feedback',
          priority: 'normal',
        },
        {
          recipientId: buyerBudi.id,
          type: 'ORDER_READY',
          title: 'Pesanan Siap Diambil di Bengkel!',
          message: 'Roller CVT Daytona & Kampas Rem NMAX sudah disiapkan di rak kasir bengkel.',
          targetUrl: '/account/orders',
          priority: 'high',
        },
      ],
    });
  }

  // 13. Workshop Employees + Weekly Job Ledgers (Cashier logs job -> Admin sets fee -> ACC Week)
  const employeeDefs = [
    { name: 'Uda Marko', specialty: 'Mekanik Mesin & Turun Mesin' },
    { name: 'Andi Mekanik', specialty: 'Mekanik Matic & CVT' },
    { name: 'Riko Mekanik', specialty: 'Servis Harian & Kelistrikan' },
  ];
  for (const emp of employeeDefs) {
    await prisma.workshopEmployee.upsert({
      where: { name: emp.name },
      update: {},
      create: { name: emp.name, specialty: emp.specialty, isActive: true },
    });
  }

  const existingThisWeek = await prisma.weeklyPayrollLedger.findFirst({
    where: { workerName: 'Uda Marko' },
  });

  if (!existingThisWeek) {
    const thisWeek = getWeekBounds(now);
    const lastWeek = getWeekBounds(daysAgo(7));

    await prisma.workerPerformanceReport.deleteMany({});
    await prisma.weeklyPayrollLedger.deleteMany({});

    // A. MINGGU LALU — Uda Marko (SUDAH ACC BAYAR GAJI & TERKUNCI PERMANEN)
    const markoLastWeek = await prisma.weeklyPayrollLedger.create({
      data: {
        workerName: 'Uda Marko',
        weekKey: lastWeek.weekKey,
        weekStart: lastWeek.weekStart,
        weekEnd: lastWeek.weekEnd,
        baseWeeklySalary: 0,
        adminAdjustment: 50000,
        adjustmentNote: 'Bonus rajin minggu lalu',
        status: 'paid',
        approvedById: admin.id,
        approvedByName: admin.name,
        approvedAt: daysAgo(1),
      },
    });

    const lwMon = new Date(lastWeek.weekStart);
    lwMon.setHours(10, 0, 0, 0);
    const lwWed = new Date(lastWeek.weekStart);
    lwWed.setDate(lwWed.getDate() + 2);
    lwWed.setHours(14, 30, 0, 0);

    await prisma.workerPerformanceReport.createMany({
      data: [
        {
          ledgerId: markoLastWeek.id,
          workerName: 'Uda Marko',
          cashierId: cashier.id,
          periodDate: lwMon,
          shiftLabel: 'Senin',
          attendanceStatus: 'hadir',
          workTitle: 'Bongkar Mesin Jupiter Z (Ganti Piston & Setel Klep)',
          vehicleNote: 'Yamaha Jupiter Z',
          serviceSeverity: 'sulit',
          adminServiceFee: 180000,
          feeStatus: 'priced',
          tasksCompleted: 1,
          dailyPayTotal: 180000,
          qualityScore: 5,
          summary: 'Bongkar mesin atas & bawah selesai rapi.',
          adminReviewed: true,
          reviewedAt: daysAgo(1),
        },
        {
          ledgerId: markoLastWeek.id,
          workerName: 'Uda Marko',
          cashierId: cashier.id,
          periodDate: lwWed,
          shiftLabel: 'Rabu',
          attendanceStatus: 'hadir',
          workTitle: 'Servis CVT & Ganti Kampas Rem Beat',
          vehicleNote: 'Honda Beat Street',
          serviceSeverity: 'sedang',
          adminServiceFee: 45000,
          feeStatus: 'priced',
          tasksCompleted: 1,
          dailyPayTotal: 45000,
          qualityScore: 5,
          summary: 'Pekerjaan cepat, tarikan halus.',
          adminReviewed: true,
          reviewedAt: daysAgo(1),
        },
      ],
    });

    // B. MINGGU INI — Uda Marko & Andi Mekanik (AKTIF / OPEN)
    const markoThisWeek = await prisma.weeklyPayrollLedger.create({
      data: {
        workerName: 'Uda Marko',
        weekKey: thisWeek.weekKey,
        weekStart: thisWeek.weekStart,
        weekEnd: thisWeek.weekEnd,
        status: 'open',
      },
    });

    const andiThisWeek = await prisma.weeklyPayrollLedger.create({
      data: {
        workerName: 'Andi Mekanik',
        weekKey: thisWeek.weekKey,
        weekStart: thisWeek.weekStart,
        weekEnd: thisWeek.weekEnd,
        status: 'open',
      },
    });

    await prisma.workerPerformanceReport.createMany({
      data: [
        {
          ledgerId: markoThisWeek.id,
          workerName: 'Uda Marko',
          cashierId: cashier.id,
          periodDate: now,
          shiftLabel: 'Hari Ini',
          attendanceStatus: 'hadir',
          workTitle: 'Ganti Oli MPX 2 + Cek Rem & Rantai',
          vehicleNote: 'Honda Vario 160 • BB 4912 XY',
          serviceSeverity: 'ringan',
          adminServiceFee: 20000,
          feeStatus: 'priced',
          tasksCompleted: 1,
          dailyPayTotal: 20000,
          qualityScore: 5,
          summary: 'Ganti oli dan stel rem selesai 20 menit.',
          adminReviewed: true,
          reviewedAt: now,
        },
        {
          ledgerId: markoThisWeek.id,
          workerName: 'Uda Marko',
          cashierId: cashier.id,
          periodDate: now,
          shiftLabel: 'Hari Ini',
          attendanceStatus: 'hadir',
          workTitle: 'Bongkar CVT + Ganti V-Belt & Roller',
          vehicleNote: 'Yamaha NMAX 155',
          serviceSeverity: 'sedang',
          adminServiceFee: 0,
          feeStatus: 'pending',
          tasksCompleted: 1,
          dailyPayTotal: 0,
          qualityScore: 5,
          summary: 'Baru selesai dikerjakan Uda Marko, menunggu Admin menentukan biaya jasanya.',
          adminReviewed: false,
        },
        {
          ledgerId: andiThisWeek.id,
          workerName: 'Andi Mekanik',
          cashierId: cashier.id,
          periodDate: now,
          shiftLabel: 'Hari Ini',
          attendanceStatus: 'hadir',
          workTitle: 'Tune Up Injeksi & Ganti Busi',
          vehicleNote: 'Honda Scoopy',
          serviceSeverity: 'sedang',
          adminServiceFee: 40000,
          feeStatus: 'priced',
          tasksCompleted: 1,
          dailyPayTotal: 40000,
          qualityScore: 5,
          summary: 'Tarikan kembali enteng.',
          adminReviewed: true,
          reviewedAt: now,
        },
      ],
    });
  }

  // 14. Sample POS Receipt with Percentage Install Fee & QR/PDF support
  if (!(await prisma.order.findFirst({ where: { receiptNumber: { not: null } } }))) {
    const vbelt = prodMap['VBLT-K0J'];
    const busi = prodMap['ELC-BSI-NGK'];
    if (vbelt && busi) {
      const sampleDetails = {
        receiptNumber: 'BUM-20261222-1001',
        issuedAt: now.toISOString(),
        cashierName: cashier.name,
        mechanicName: 'Andi Mekanik',
        vehicleInfo: 'Honda Vario 160 • BB 4912 XY',
        motorCondition: 'Tarikan CVT bergetar saat awal jalan; ruang CVT dibersihkan, busi & V-Belt diganti baru.',
        catalogItems: [
          {
            productId: vbelt.id,
            name: vbelt.name,
            sku: vbelt.sku,
            quantity: 1,
            unitPrice: 135000,
            subtotal: 135000,
          },
          {
            productId: busi.id,
            name: busi.name,
            sku: busi.sku,
            quantity: 1,
            unitPrice: 28000,
            subtotal: 28000,
          },
        ],
        manualItems: [],
        services: [
          { name: 'Servis CVT / Pasang V-Belt & Roller', difficulty: 'sedang', fee: 50000 },
        ],
        difficultyLevel: 'sedang',
        installFeePercent: 20,
        installFeeBaseMode: 'items',
        installFeeBase: 163000,
        installFeeAmount: 32600,
        itemsSubtotal: 163000,
        servicesSubtotal: 50000,
        extraAdjustment: 0,
        adjustmentNote: '',
        grandTotal: 245600,
        paymentMethod: 'Tunai',
        paidAmount: 250000,
        changeAmount: 4400,
      };

      await prisma.order.create({
        data: {
          receiptNumber: 'BUM-20261222-1001',
          customerId: buyerBudi.id,
          customerName: buyerBudi.name,
          customerPhone: buyerBudi.phone,
          vehicleInfo: sampleDetails.vehicleInfo,
          motorCondition: sampleDetails.motorCondition,
          mechanicName: sampleDetails.mechanicName,
          paymentMethod: 'Tunai',
          paidAmount: 250000,
          changeAmount: 4400,
          receiptDetails: JSON.stringify(sampleDetails),
          total: 245600,
          status: 'completed',
          items: {
            create: [
              { productId: vbelt.id, quantity: 1, unitPrice: 135000 },
              { productId: busi.id, quantity: 1, unitPrice: 28000 },
            ],
          },
        },
      });
    }
  }

  // Summary printout
  const summary = {
    users: await prisma.user.count(),
    brands: await prisma.brand.count(),
    motorcycles: await prisma.motorcycle.count(),
    categories: await prisma.category.count(),
    products: await prisma.product.count(),
    orders: await prisma.order.count(),
    bookings: await prisma.booking.count(),
    workLogs: await prisma.workLog.count(),
    reports: await prisma.report.count(),
    purchasePlans: await prisma.purchasePlan.count(),
    feedbacks: await prisma.customerFeedback.count(),
    stockReports: await prisma.stockReport.count(),
    performanceReports: await prisma.workerPerformanceReport.count(),
    notifications: await prisma.notification.count(),
  };

  console.log('SEED SUMMARY:', JSON.stringify(summary, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
