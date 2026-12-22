import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const reports = await prisma.stockReport.findMany({
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            stock: true,
            minimumStock: true,
            price: true,
            stockInspectionStatus: true,
            orderedQuantity: true,
            lastInspectedAt: true,
          },
        },
        cashier: { select: { id: true, name: true } },
        reviewer: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error('Admin Stock Reports GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      reportId,
      action,
      newStock,
      newMinimumStock,
      newPrice,
      inspectionStatus,
      orderedQuantity,
      adminNote,
    } = body;

    if (!reportId || !['confirmed', 'rejected'].includes(action)) {
      return NextResponse.json({ error: 'Data konfirmasi stok tidak valid' }, { status: 400 });
    }

    const report = await prisma.stockReport.findUnique({
      where: { id: reportId },
      include: { product: true },
    });

    if (!report) {
      return NextResponse.json({ error: 'Laporan stok tidak ditemukan' }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      let updatedProduct = report.product;

      if (action === 'confirmed') {
        const finalStock = newStock !== undefined ? Math.max(0, parseInt(newStock)) : report.reportedStock;
        const finalMinStock =
          newMinimumStock !== undefined ? Math.max(0, parseInt(newMinimumStock)) : report.product.minimumStock;
        const finalPrice = newPrice !== undefined ? Math.max(0, parseFloat(newPrice)) : report.product.price;

        const validStatuses = ['ordered', 'left_empty', 'checked_ok', 'uninspected'];
        const resolvedInspectionStatus = validStatuses.includes(inspectionStatus)
          ? inspectionStatus
          : finalStock > finalMinStock
          ? 'checked_ok'
          : finalStock === 0
          ? 'left_empty'
          : 'ordered';

        const resolvedOrderedQty =
          resolvedInspectionStatus === 'ordered'
            ? Math.max(1, parseInt(orderedQuantity) || report.product.orderedQuantity || 5)
            : 0;

        updatedProduct = await tx.product.update({
          where: { id: report.productId },
          data: {
            stock: finalStock,
            minimumStock: finalMinStock,
            price: finalPrice,
            stockInspectionStatus: resolvedInspectionStatus,
            orderedQuantity: resolvedOrderedQty,
            lastInspectedAt: new Date(),
          },
        });

        if (finalStock !== report.product.stock) {
          await tx.inventoryMovement.create({
            data: {
              productId: report.productId,
              previousStock: report.product.stock,
              change: finalStock - report.product.stock,
              currentStock: finalStock,
              type: 'manual_adjustment',
              userId: session.userId,
            },
          });
        }
      }

      const updatedReport = await tx.stockReport.update({
        where: { id: reportId },
        data: {
          status: action,
          reviewedById: session.userId,
          adminNote: adminNote?.trim() || null,
          reviewedAt: new Date(),
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              stock: true,
              minimumStock: true,
              price: true,
              stockInspectionStatus: true,
              orderedQuantity: true,
              lastInspectedAt: true,
            },
          },
          cashier: { select: { id: true, name: true } },
          reviewer: { select: { id: true, name: true } },
        },
      });

      const statusText =
        updatedProduct.stockInspectionStatus === 'ordered'
          ? 'Sedang Dipesan Admin'
          : updatedProduct.stockInspectionStatus === 'left_empty'
          ? 'Dibiarkan Kosong oleh Admin'
          : 'Tersedia / Sudah Diperiksa';

      await tx.notification.create({
        data: {
          recipientId: report.cashierId,
          type: action === 'confirmed' ? 'STOCK_REPORT_CONFIRMED' : 'STOCK_REPORT_REJECTED',
          title:
            action === 'confirmed'
              ? `Stok ${report.product.name} Diperiksa Admin (${statusText})`
              : `Laporan Stok ${report.product.name} Ditolak Admin`,
          message:
            action === 'confirmed'
              ? `Admin memvalidasi stok sistem = ${updatedProduct.stock} pcs. Status: ${statusText}.`
              : `Admin menolak laporan stok: ${adminNote || 'Tetap gunakan stok sistem saat ini.'}`,
          targetUrl: '/dashboard/cashier/stock',
          priority: 'normal',
        },
      });

      await tx.auditLog.create({
        data: {
          userId: session.userId,
          action: action === 'confirmed' ? 'CONFIRM_CASHIER_STOCK_REPORT' : 'REJECT_CASHIER_STOCK_REPORT',
          entity: 'StockReport',
          entityId: reportId,
          details:
            action === 'confirmed'
              ? `${report.product.name}: ${report.product.stock} -> ${updatedProduct.stock} (${updatedProduct.stockInspectionStatus})`
              : `Rejected: ${adminNote || 'No note'}`,
        },
      });

      return { updatedReport, updatedProduct };
    });

    return NextResponse.json({
      success: true,
      report: result.updatedReport,
      product: result.updatedProduct,
    });
  } catch (error) {
    console.error('Admin Stock Reports PUT Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
