import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { getWeekBounds, toWibDateKey, parseWibDateKey } from '@/lib/performanceLedger';
import { getProductPricingTiers } from '@/lib/productDetails';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [products, categories, recentOrders, employees] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true, stock: { gt: 0 }, sku: { not: 'JASA-SERVIS-POS' } },
        include: {
          category: true,
          compatibleMotorcycles: {
            include: { brand: true, transmission: true },
          },
          priceHistories: {
            orderBy: { createdAt: 'desc' },
            take: 3,
          },
        },
        orderBy: { name: 'asc' },
      }),
      prisma.category.findMany({ orderBy: { name: 'asc' } }),
      prisma.order.findMany({
        where: { receiptNumber: { not: null } },
        orderBy: { createdAt: 'desc' },
        take: 8,
        select: {
          id: true,
          receiptNumber: true,
          customerName: true,
          vehicleInfo: true,
          total: true,
          paymentMethod: true,
          createdAt: true,
        },
      }),
      prisma.workshopEmployee.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      }),
    ]);

    return NextResponse.json({ products, categories, recentOrders, employees });
  } catch (error) {
    console.error('Cashier POS GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      transactionMode = 'service', // 'belanja' | 'service'
      buyerType = 'umum', // 'umum' (20%) | 'bengkel' (10%) | 'normal' (0%)
      markupPercent,
      customerName,
      customerPhone,
      vehicleInfo = '',
      motorCondition = '',
      mechanicName = '',
      paymentMethod = 'Tunai',
      cashReceived = 0,
      items = [],
      manualItems = [],
      services = [],
      difficultyLevel = 'ringan',
      installFeePercent = 10,
      installFeeBaseMode = 'items', // 'items' | 'items_plus_services'
      extraAdjustment = 0,
      adjustmentNote = '',
    } = body;

    const cleanMode: 'belanja' | 'service' = transactionMode === 'belanja' ? 'belanja' : 'service';
    const cleanBuyerType: 'umum' | 'bengkel' | 'normal' =
      buyerType === 'bengkel' ? 'bengkel' : buyerType === 'normal' ? 'normal' : 'umum';

    if (!customerName?.trim() || !customerPhone?.trim()) {
      return NextResponse.json({ error: 'Nama pelanggan dan nomor HP/WA wajib diisi' }, { status: 400 });
    }

    const hasCatalogItems = Array.isArray(items) && items.length > 0;
    const hasManualItems = Array.isArray(manualItems) && manualItems.some((m: any) => m.name?.trim());
    const hasServices = Array.isArray(services) && services.some((s: any) => s.name?.trim());

    if (cleanMode === 'belanja' && !hasCatalogItems && !hasManualItems) {
      return NextResponse.json(
        { error: 'Mode Belanja Barang membutuhkan minimal 1 barang yang dipilih.' },
        { status: 400 }
      );
    }

    if (cleanMode === 'service' && !hasCatalogItems && !hasManualItems && !hasServices) {
      return NextResponse.json(
        { error: 'Tambahkan minimal 1 barang atau 1 pekerjaan servis.' },
        { status: 400 }
      );
    }

    if (cleanMode === 'service' && !mechanicName?.trim()) {
      return NextResponse.json(
        { error: 'Pilih mekanik yang mengerjakan agar aktivitas otomatis masuk ke buku kinerja hari ini.' },
        { status: 400 }
      );
    }

    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const receiptNumber = `BUM-${ymd}-${suffix}`;

    const result = await prisma.$transaction(async (tx) => {
      let itemsSubtotal = 0;
      let catalogWorkshopMarkup = 0;
      const resolvedOrderItems: { productId: string; quantity: number; unitPrice: number }[] = [];
      const inventoryUpdates: { productId: string; quantity: number; previousStock: number }[] = [];
      const receiptCatalogItems: Array<{
        productId: string;
        name: string;
        sku: string | null;
        quantity: number;
        unitPrice: number;
        subtotal: number;
      }> = [];

      // 1. Catalog items
      for (const item of items) {
        const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: { category: true },
        });
        if (!product || !product.isActive) {
          throw new Error('Produk tidak ditemukan atau tidak aktif');
        }
        if (product.stock < qty) {
          throw new Error(`Stok tidak mencukupi untuk ${product.name} (sisa ${product.stock})`);
        }
        const unitPrice = product.price;
        const sub = unitPrice * qty;
        itemsSubtotal += sub;
        const tiers = getProductPricingTiers(product);
        catalogWorkshopMarkup += Math.round((sub * tiers.workshopPercent) / 100);
        resolvedOrderItems.push({ productId: product.id, quantity: qty, unitPrice });
        inventoryUpdates.push({ productId: product.id, quantity: qty, previousStock: product.stock });
        receiptCatalogItems.push({
          productId: product.id,
          name: product.name,
          sku: product.sku,
          quantity: qty,
          unitPrice,
          subtotal: sub,
        });
      }

      // 2. Manual sparepart items
      let manualSubtotal = 0;
      const cleanManualItems: Array<{ name: string; quantity: number; unitPrice: number; subtotal: number }> = [];
      for (const m of manualItems) {
        if (!m.name?.trim()) continue;
        const qty = Math.max(1, parseInt(m.quantity, 10) || 1);
        const price = Math.max(0, parseFloat(m.unitPrice) || 0);
        const sub = qty * price;
        itemsSubtotal += sub;
        manualSubtotal += sub;
        cleanManualItems.push({ name: m.name.trim(), quantity: qty, unitPrice: price, subtotal: sub });
      }

      // 3. Markup percentage on parts (Umum 20% vs Sesama Bengkel per-product 5-10% vs Normal 0%)
      const hasExplicitMarkup =
        markupPercent !== undefined && markupPercent !== null && String(markupPercent).trim() !== '';
      const usePerProductWorkshop = cleanBuyerType === 'bengkel' && !hasExplicitMarkup;

      const defaultMarkup =
        cleanBuyerType === 'bengkel' ? 10 : cleanBuyerType === 'normal' ? 0 : 20;
      const markupAmount = usePerProductWorkshop
        ? catalogWorkshopMarkup + Math.round((manualSubtotal * 10) / 100)
        : itemsSubtotal > 0
        ? Math.round(
            (itemsSubtotal *
              (hasExplicitMarkup
                ? Math.min(200, Math.max(0, parseFloat(markupPercent) || 0))
                : defaultMarkup)) /
              100
          )
        : 0;
      const effectiveMarkupPct = usePerProductWorkshop
        ? itemsSubtotal > 0
          ? Math.round((markupAmount / itemsSubtotal) * 1000) / 10
          : 8
        : hasExplicitMarkup
        ? Math.min(200, Math.max(0, parseFloat(markupPercent) || 0))
        : defaultMarkup;
      const itemsWithMarkup = itemsSubtotal + markupAmount;

      // 4. Services & difficulty installation fee (ONLY in 'service' mode)
      let servicesSubtotal = 0;
      const cleanServices: Array<{
        name: string;
        difficulty: string;
        fee: number;
      }> = [];

      if (cleanMode === 'service') {
        for (const s of services) {
          if (!s.name?.trim()) continue;
          const fee = Math.max(0, parseFloat(s.fee) || 0);
          servicesSubtotal += fee;
          cleanServices.push({
            name: s.name.trim(),
            difficulty: s.difficulty || difficultyLevel,
            fee,
          });
        }
      }

      const pct =
        cleanMode === 'service'
          ? Math.min(200, Math.max(0, parseFloat(installFeePercent) || 0))
          : 0;
      const pctBase =
        installFeeBaseMode === 'items_plus_services'
          ? itemsWithMarkup + servicesSubtotal
          : itemsWithMarkup > 0
          ? itemsWithMarkup
          : servicesSubtotal;
      const installFeeAmount = cleanMode === 'service' ? Math.round((pctBase * pct) / 100) : 0;

      // 5. Extra adjustment (+ extra / - discount)
      const parsedAdj = parseFloat(extraAdjustment) || 0;
      const totalServiceAndInstall = servicesSubtotal + installFeeAmount;
      const grandTotal = Math.max(0, itemsWithMarkup + totalServiceAndInstall + parsedAdj);

      // Sync non-catalog fees cleanly in OrderItem so sum(OrderItem) == grandTotal
      const nonCatalogSum = grandTotal - receiptCatalogItems.reduce((s, x) => s + x.subtotal, 0);
      if (nonCatalogSum > 0) {
        let serviceCategory = await tx.category.findFirst({ where: { name: 'Jasa Bengkel' } });
        if (!serviceCategory) {
          serviceCategory = await tx.category.create({ data: { name: 'Jasa Bengkel' } });
        }
        let serviceProduct = await tx.product.findFirst({ where: { sku: 'JASA-SERVIS-POS' } });
        if (!serviceProduct) {
          serviceProduct = await tx.product.create({
            data: {
              name: 'Jasa Servis, Margin & Pasang Bengkel',
              description: 'Biaya jasa servis, pemasangan, dan penyesuaian di Bengkel Bintang Uli Motor',
              price: nonCatalogSum,
              stock: 99999,
              minimumStock: 0,
              sku: 'JASA-SERVIS-POS',
              categoryId: serviceCategory.id,
              isActive: true,
            },
          });
        }
        resolvedOrderItems.push({
          productId: serviceProduct.id,
          quantity: 1,
          unitPrice: nonCatalogSum,
        });
      }

      const paid =
        paymentMethod === 'Tunai'
          ? Math.max(grandTotal, parseFloat(cashReceived) || grandTotal)
          : grandTotal;
      const change = paymentMethod === 'Tunai' ? Math.max(0, paid - grandTotal) : 0;

      const cleanMechName =
        cleanMode === 'service' ? mechanicName.trim() : 'Pembelian Barang Langsung';

      const receiptDetailsObj = {
        receiptNumber,
        issuedAt: now.toISOString(),
        transactionMode: cleanMode,
        buyerType: cleanBuyerType,
        markupPercent: effectiveMarkupPct,
        markupAmount,
        cashierName: session.name,
        mechanicName: cleanMechName,
        vehicleInfo: vehicleInfo?.trim() || '',
        motorCondition: motorCondition?.trim() || '',
        catalogItems: receiptCatalogItems,
        manualItems: cleanManualItems,
        services: cleanServices,
        difficultyLevel: cleanMode === 'service' ? difficultyLevel : 'custom',
        installFeePercent: pct,
        installFeeBaseMode,
        installFeeBase: pctBase,
        installFeeAmount,
        itemsSubtotal,
        servicesSubtotal,
        extraAdjustment: parsedAdj,
        adjustmentNote: adjustmentNote?.trim() || '',
        grandTotal,
        paymentMethod,
        paidAmount: paid,
        changeAmount: change,
      };

      const newOrder = await tx.order.create({
        data: {
          receiptNumber,
          customerId: null,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          vehicleInfo: vehicleInfo?.trim() || null,
          motorCondition: motorCondition?.trim() || null,
          mechanicName: cleanMechName,
          paymentMethod,
          paidAmount: paid,
          changeAmount: change,
          receiptDetails: JSON.stringify(receiptDetailsObj),
          total: grandTotal,
          status: 'completed',
          items: {
            create: resolvedOrderItems,
          },
        },
        include: { items: { include: { product: true } } },
      });

      // Deduct catalog stock
      for (const update of inventoryUpdates) {
        await tx.product.update({
          where: { id: update.productId },
          data: { stock: { decrement: update.quantity } },
        });

        await tx.inventoryMovement.create({
          data: {
            productId: update.productId,
            previousStock: update.previousStock,
            change: -update.quantity,
            currentStock: update.previousStock - update.quantity,
            type: 'sale',
            userId: session.userId,
          },
        });
      }

      // 6. AUTO-SYNC SERVICE ACTIVITIES INTO TODAY'S BUKU KINERJA KARYAWAN!
      let loggedPerformanceCount = 0;
      if (cleanMode === 'service') {
        const todayKey = toWibDateKey(now);
        const entryDate = parseWibDateKey(todayKey);
        const { weekKey, weekStart, weekEnd } = getWeekBounds(todayKey);

        await tx.workshopEmployee.upsert({
          where: { name: cleanMechName },
          update: {},
          create: { name: cleanMechName, specialty: 'Mekanik Bengkel', isActive: true },
        });

        let ledger = await tx.weeklyPayrollLedger.findUnique({
          where: { workerName_weekKey: { workerName: cleanMechName, weekKey } },
        });

        if (ledger && ledger.status === 'paid') {
          throw new Error(
            `Buku minggu ini untuk ${cleanMechName} sudah di-ACC & terkunci. Pilih mekanik lain atau buka minggu baru.`
          );
        }

        if (!ledger) {
          ledger = await tx.weeklyPayrollLedger.create({
            data: {
              workerName: cleanMechName,
              weekKey,
              weekStart,
              weekEnd,
              status: 'open',
            },
          });
        }

        const dayLabel = entryDate.toLocaleDateString('id-ID', {
          timeZone: 'Asia/Jakarta',
          weekday: 'long',
        });

        const allCombinedParts = [
          ...receiptCatalogItems.map((c) => ({
            productId: c.productId,
            partName: c.name,
            sku: c.sku || null,
            unitPrice: c.unitPrice,
            qty: c.quantity,
            partTotal: c.subtotal,
          })),
          ...cleanManualItems.map((m) => ({
            productId: null,
            partName: m.name,
            sku: null,
            unitPrice: m.unitPrice,
            qty: m.quantity,
            partTotal: m.subtotal,
          })),
        ];

        const totalPartsCount = allCombinedParts.reduce((s, p) => s + p.qty, 0);
        const combinedPartNameSummary =
          allCombinedParts.length === 1
            ? allCombinedParts[0].partName
            : allCombinedParts.length > 1
            ? `${allCombinedParts[0].partName} + ${allCombinedParts.length - 1} barang lainnya`
            : '';
        const primaryPartMetaJson =
          allCombinedParts.length > 0
            ? JSON.stringify({
                productId: allCombinedParts[0].productId,
                partName: combinedPartNameSummary,
                unitPrice:
                  totalPartsCount > 0 ? Math.round(itemsWithMarkup / totalPartsCount) : itemsWithMarkup,
                qty: totalPartsCount,
                partTotal: itemsWithMarkup,
              })
            : null;

        const vehicleContext = [
          vehicleInfo?.trim(),
          motorCondition?.trim(),
          `Nota ${receiptNumber}`,
        ]
          .filter(Boolean)
          .join(' • ');

        if (cleanServices.length > 0) {
          for (let idx = 0; idx < cleanServices.length; idx++) {
            const svc = cleanServices[idx];
            const includeParts = idx === 0 && allCombinedParts.length > 0;
            const jobFee = svc.fee + (idx === 0 ? installFeeAmount : 0);

            await tx.workerPerformanceReport.create({
              data: {
                ledgerId: ledger.id,
                workerName: cleanMechName,
                cashierId: session.userId,
                periodDate: entryDate,
                shiftLabel: dayLabel,
                attendanceStatus: 'hadir',
                workTitle: svc.name,
                vehicleNote: vehicleContext || null,
                serviceSeverity: svc.difficulty || 'ringan',
                itemsCount: includeParts ? totalPartsCount : 0,
                partsTotal: includeParts ? itemsWithMarkup : 0,
                entriesJson: includeParts ? primaryPartMetaJson : null,
                adminServiceFee: jobFee,
                feeStatus: jobFee > 0 ? 'priced' : 'pending',
                tasksCompleted: 1,
                dailyPayTotal: jobFee,
                summary: `${svc.name} (${receiptNumber})`,
                adminReviewed: false,
              },
            });
            loggedPerformanceCount++;
          }
        } else if (allCombinedParts.length > 0) {
          await tx.workerPerformanceReport.create({
            data: {
              ledgerId: ledger.id,
              workerName: cleanMechName,
              cashierId: session.userId,
              periodDate: entryDate,
              shiftLabel: dayLabel,
              attendanceStatus: 'hadir',
              workTitle: `Pasang ${combinedPartNameSummary}`,
              vehicleNote: vehicleContext || null,
              serviceSeverity: difficultyLevel || 'ringan',
              itemsCount: totalPartsCount,
              partsTotal: itemsWithMarkup,
              entriesJson: primaryPartMetaJson,
              adminServiceFee: installFeeAmount,
              feeStatus: installFeeAmount > 0 ? 'priced' : 'pending',
              tasksCompleted: 1,
              dailyPayTotal: installFeeAmount,
              summary: `Pasang ${combinedPartNameSummary} (${receiptNumber})`,
              adminReviewed: false,
            },
          });
          loggedPerformanceCount++;
        }

        const admins = await tx.user.findMany({ where: { role: 'admin' } });
        if (admins.length > 0 && loggedPerformanceCount > 0) {
          await tx.notification.createMany({
            data: admins.map((a) => ({
              recipientId: a.id,
              type: 'NEW_EMPLOYEE_JOB',
              title: `Servis Nota ${receiptNumber} -> ${cleanMechName}`,
              message: `${loggedPerformanceCount} aktivitas servis dari kasir ${session.name} otomatis masuk ke buku kinerja ${cleanMechName} hari ini.`,
              targetUrl: '/dashboard/admin/recap',
              priority: 'normal',
            })),
          });
        }
      }

      await tx.auditLog.create({
        data: {
          userId: session.userId,
          action: 'CREATE_CASHIER_POS_ORDER',
          entity: 'Order',
          entityId: newOrder.id,
          details: `${receiptNumber} [${cleanMode}/${cleanBuyerType}+${effectiveMarkupPct}%] (${paymentMethod}), Total: Rp ${grandTotal.toLocaleString('id-ID')}, LoggedKinerja=${loggedPerformanceCount}`,
        },
      });

      return { order: newOrder, loggedPerformanceCount, mechanicName: cleanMechName };
    });

    return NextResponse.json({
      success: true,
      order: result.order,
      loggedPerformanceCount: result.loggedPerformanceCount,
      mechanicName: result.mechanicName,
    });
  } catch (error: any) {
    console.error('Cashier POS POST error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 400 });
  }
}
