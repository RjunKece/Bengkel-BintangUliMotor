import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { getRichProductDetails } from '@/lib/productDetails';
import { getCurrentPriceVersion } from '@/lib/priceSyncBus';

/**
 * Role-aware workshop product catalog endpoint:
 * - Guest / Customer (`guest` / `buyer`): ONLY returns Bawa Pulang & Sekalian Pasang prices
 *   plus public discount/price-increase percentages (`previousPrice` mapped into public tiers).
 *   NEVER exposes `basePrice` (modal) or `workshopPrice` / `workshopPercent` (5-10%).
 * - Staff (`cashier` / `admin`): Returns FULL pricing breakdown (Modal, Bengkel 5-10%, Bawa 15-20%, Pasang 20%+)
 *   and recent Admin price change history.
 */
export async function GET() {
  try {
    const session = await verifySession();
    const role = session?.role || 'guest';
    const isStaff = role === 'admin' || role === 'cashier';

    const rawProducts = await prisma.product.findMany({
      where: {
        isActive: true,
        AND: [
          { sku: { not: 'JASA-SERVIS-POS' } },
          { NOT: { sku: { startsWith: 'CATALOG-' } } },
        ],
      },
      include: {
        category: true,
        compatibleMotorcycles: {
          include: { brand: true, transmission: true },
        },
        priceHistories: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: [{ name: 'asc' }],
    });

    const products = rawProducts.map((p) => {
      const rich = getRichProductDetails(p);
      const hasChange =
        p.previousPrice !== null &&
        p.previousPrice !== undefined &&
        p.previousPrice > 0 &&
        p.previousPrice !== p.price;

      const priceDeltaPercent = hasChange
        ? Math.round((((p.price - (p.previousPrice as number)) / (p.previousPrice as number)) * 100) * 10) / 10
        : 0;

      const previousTakeawayPrice = hasChange
        ? Math.round(((p.previousPrice as number) * (100 + rich.takeawayPercent)) / 100)
        : null;
      const previousInstallPrice = hasChange
        ? Math.round(((p.previousPrice as number) * (100 + rich.installPercent)) / 100)
        : null;
      const previousWorkshopPrice = hasChange
        ? Math.round(((p.previousPrice as number) * (100 + rich.workshopPercent)) / 100)
        : null;

      const hidePublicPrice = !isStaff && p.showPublicPrice === false;

      const publicBase = {
        id: p.id,
        sku: p.sku,
        name: p.name,
        description: p.description || '',
        categoryName: p.category?.name || 'Umum',
        subCategory: rich.subCategory,
        aliases: rich.aliases,
        realCompatibility:
          p.realCompatibility ||
          rich.compatibleMotors.map((m) => m.name).join(', ') ||
          'Berbagai tipe motor harian',
        compatibleMotors: rich.compatibleMotors,
        stock: p.stock,
        inStock: p.stock > 0,
        lowStockWarning: p.stock > 0 && p.stock <= 2,
        showPublicPrice: p.showPublicPrice,
        askPriceViaWa: hidePublicPrice,
        takeawayPrice: hidePublicPrice ? null : rich.takeawayPrice,
        installPrice: hidePublicPrice ? null : rich.installPrice,
        previousTakeawayPrice: hidePublicPrice ? null : previousTakeawayPrice,
        previousInstallPrice: hidePublicPrice ? null : previousInstallPrice,
        priceDeltaPercent: hidePublicPrice ? 0 : priceDeltaPercent,
        priceChangedAt: p.priceChangedAt,
        effortLevel: rich.effortLevel,
        effortNote: p.effortNote || rich.effortNote,
        installTime: rich.installTime,
        motorArea: rich.motorArea,
        areaIcon: rich.areaIcon,
        areaBadgeClass: rich.areaBadgeClass,
        placementDetail: rich.placementDetail,
        functionSummary: rich.functionSummary,
        serviceInterval: rich.serviceInterval,
      };

      if (!isStaff) {
        return publicBase;
      }

      return {
        ...publicBase,
        basePrice: p.price,
        previousBasePrice: p.previousPrice,
        workshopPercent: rich.workshopPercent,
        workshopPrice: rich.workshopPrice,
        previousWorkshopPrice,
        takeawayPercent: rich.takeawayPercent,
        installPercent: rich.installPercent,
        minimumStock: p.minimumStock,
        stockInspectionStatus: p.stockInspectionStatus,
        orderedQuantity: p.orderedQuantity,
        priceHistories: p.priceHistories,
      };
    });

    return NextResponse.json(
      {
        roleView: role,
        isStaff,
        priceVersion: getCurrentPriceVersion(),
        syncedAt: new Date().toISOString(),
        products,
      },
      {
        headers: {
          'Cache-Control': 'private, no-store, no-cache, max-age=0, must-revalidate',
          Pragma: 'no-cache',
        },
      }
    );
  } catch (error) {
    console.error('Public/Role Products GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
