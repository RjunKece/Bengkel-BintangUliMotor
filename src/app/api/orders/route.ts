import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { getRichProductDetails } from '@/lib/productDetails';
import {
  normalizeIndoPhone,
  getClientIp,
  checkSlidingRateLimit,
  buildWorkshopWhatsAppUrl,
} from '@/lib/guestGuard';

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    const body = await req.json();
    const {
      items,
      expectedTotal,
      acceptUpdatedPrice = false,
      customerName,
      customerPhone,
      vehicleInfo,
      source,
      notes,
    } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Keranjang belanja kosong' }, { status: 400 });
    }

    const isAssisted =
      (source === 'admin_assisted' || source === 'cashier_pos') &&
      Boolean(session && ['admin', 'cashier'].includes(session.role));

    const isGuestPreOrder = !session;

    let finalCustomerName = session?.name || '';
    let normalizedPhone: string | null = null;

    if (isGuestPreOrder || isAssisted) {
      const cleanName = String(customerName || '').trim();
      const validPhone = normalizeIndoPhone(String(customerPhone || ''));
      if (cleanName.length < 2) {
        return NextResponse.json(
          { error: 'Masukkan nama lengkap pemesan (minimal 2 huruf)' },
          { status: 400 }
        );
      }
      if (!validPhone) {
        return NextResponse.json(
          { error: 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 0812xxxx)' },
          { status: 400 }
        );
      }
      finalCustomerName = cleanName;
      normalizedPhone = validPhone;
    } else if (customerPhone) {
      normalizedPhone = normalizeIndoPhone(String(customerPhone)) || String(customerPhone).trim();
    }

    // Anti-spam sliding window rate limit for unauthenticated guest pre-orders
    if (isGuestPreOrder) {
      const ip = getClientIp(req);
      const ipLimit = checkSlidingRateLimit(`guest-order-ip:${ip}`, 4, 15 * 60 * 1000);
      const phoneLimit = checkSlidingRateLimit(
        `guest-order-phone:${normalizedPhone}`,
        3,
        15 * 60 * 1000
      );
      if (!ipLimit.allowed || !phoneLimit.allowed) {
        const retrySec = Math.max(ipLimit.retryAfterSec, phoneLimit.retryAfterSec);
        return NextResponse.json(
          {
            error: `Terlalu banyak permintaan dalam waktu singkat. Coba lagi dalam ${Math.ceil(retrySec / 60)} menit atau hubungi WhatsApp kasir langsung.`,
          },
          { status: 429 }
        );
      }
    }

    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const receiptNumber = isGuestPreOrder ? `PO-${ymd}-${suffix}` : `ORD-${ymd}-${suffix}`;

    const txResult = await prisma.$transaction(async (tx) => {
      let computedTotal = 0;
      const resolvedItems: Array<{
        productId: string;
        productName: string;
        quantity: number;
        unitPrice: number;
        clientUnitPrice?: number;
        askPriceViaWa?: boolean;
      }> = [];
      const inventoryUpdates: Array<{
        productId: string;
        quantity: number;
        previousStock: number;
      }> = [];
      const priceChanges: Array<{
        productId: string;
        name: string;
        clientPrice: number;
        serverPrice: number;
      }> = [];

      for (const item of items) {
        const qty = Math.max(1, Math.min(50, parseInt(item.quantity, 10) || 1));
        const rawId = String(item.productId || '');
        const product = await tx.product.findFirst({
          where: {
            OR: [{ id: rawId }, { sku: rawId.toUpperCase() }],
          },
          include: { category: true },
        });

        if (!product || !product.isActive) {
          throw new Error(`Produk ${item.productName || item.productId} tidak ditemukan atau tidak aktif`);
        }

        // Only block or decrement stock for confirmed/authenticated orders — guest pre-orders do NOT lock stock!
        if (!isGuestPreOrder && product.stock < qty) {
          throw new Error(`Stok tidak cukup untuk ${product.name} (tersisa ${product.stock})`);
        }

        const rich = getRichProductDetails(product);
        const authoritativeUnitPrice = isAssisted
          ? Number(item.unitPrice) > 0
            ? Number(item.unitPrice)
            : rich.takeawayPrice
          : rich.takeawayPrice;

        const clientUnit = Number(item.unitPrice || 0);
        if (!isAssisted && clientUnit > 0 && Math.abs(clientUnit - authoritativeUnitPrice) >= 1) {
          priceChanges.push({
            productId: product.id,
            name: product.name,
            clientPrice: clientUnit,
            serverPrice: authoritativeUnitPrice,
          });
        }

        computedTotal += authoritativeUnitPrice * qty;
        resolvedItems.push({
          productId: product.id,
          productName: product.name,
          quantity: qty,
          unitPrice: authoritativeUnitPrice,
          clientUnitPrice: clientUnit,
          askPriceViaWa: !product.showPublicPrice,
        });

        if (!isGuestPreOrder && product.stock >= qty) {
          inventoryUpdates.push({
            productId: product.id,
            quantity: qty,
            previousStock: product.stock,
          });
        }
      }

      // Server-authoritative conflict guard if client total differs from live DB pricing
      const clientTotalNum = Number(expectedTotal || 0);
      if (
        !isAssisted &&
        !acceptUpdatedPrice &&
        ((clientTotalNum > 0 && Math.abs(clientTotalNum - computedTotal) >= 1) ||
          priceChanges.length > 0)
      ) {
        return {
          conflict: true as const,
          serverTotal: computedTotal,
          clientTotal: clientTotalNum,
          priceChanges,
        };
      }

      const initialStatus = isGuestPreOrder ? 'pending_wa_confirm' : 'pending';

      const newOrder = await tx.order.create({
        data: {
          receiptNumber,
          customerId: isAssisted || isGuestPreOrder ? null : session?.userId,
          customerName: finalCustomerName,
          customerPhone: normalizedPhone,
          vehicleInfo: vehicleInfo ? String(vehicleInfo).trim() : null,
          motorCondition: notes ? String(notes).trim() : null,
          total: computedTotal,
          status: initialStatus,
          items: {
            create: resolvedItems.map((it) => ({
              productId: it.productId,
              quantity: it.quantity,
              unitPrice: it.unitPrice,
            })),
          },
        },
        include: {
          items: { include: { product: true } },
        },
      });

      // Only deduct stock for verified/authenticated orders — NEVER lock stock for unconfirmed guest pre-orders
      if (!isGuestPreOrder) {
        for (const update of inventoryUpdates) {
          await tx.product.update({
            where: { id: update.productId },
            data: { stock: { decrement: update.quantity } },
          });

          if (session?.userId) {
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
        }
      }

      return {
        conflict: false as const,
        order: newOrder,
        resolvedItems,
        computedTotal,
      };
    });

    if (txResult.conflict) {
      return NextResponse.json(
        {
          error: 'PRICE_CHANGED',
          message: 'Harga produk baru saja diperbarui oleh Admin. Periksa harga terbaru sebelum melanjutkan.',
          serverTotal: txResult.serverTotal,
          clientTotal: txResult.clientTotal,
          priceChanges: txResult.priceChanges,
        },
        { status: 409 }
      );
    }

    const { order, resolvedItems, computedTotal } = txResult;

    // Notify cashiers (fallback admin)
    const cashiers = await prisma.user.findMany({ where: { role: 'cashier' } });
    const recipients =
      cashiers.length > 0 ? cashiers : await prisma.user.findMany({ where: { role: 'admin' } });
    if (recipients.length > 0) {
      const tag = isGuestPreOrder
        ? 'Pre-Order Tamu (Belum Potong Stok)'
        : isAssisted
          ? 'Pesanan Walk-in'
          : 'Pesanan Baru Online';
      await prisma.notification.createMany({
        data: recipients.map((rec) => ({
          recipientId: rec.id,
          type: 'NEW_ORDER',
          title: tag,
          message: `${tag} #${order.receiptNumber || order.id.slice(-6)} senilai Rp ${computedTotal.toLocaleString('id-ID')} dari ${finalCustomerName}${normalizedPhone ? ` (${normalizedPhone})` : ''}.`,
          targetUrl:
            rec.role === 'cashier'
              ? '/dashboard/cashier/requests?tab=orders'
              : '/dashboard/admin/orders',
        })),
      });
    }

    if (!isAssisted && !isGuestPreOrder && session?.userId) {
      await prisma.notification.create({
        data: {
          recipientId: session.userId,
          type: 'ORDER_CREATED',
          title: 'Pesanan Berhasil Dibuat',
          message: `Pesanan #${order.receiptNumber || order.id.slice(-6)} senilai Rp ${computedTotal.toLocaleString('id-ID')} telah dibuat. Menunggu konfirmasi kasir bengkel.`,
          targetUrl: '/account/orders',
        },
      });
    }

    const itemLines = resolvedItems
      .map(
        (it) =>
          `- ${it.productName} (${it.quantity}x) : ${it.askPriceViaWa ? 'Tanya Harga Resmi' : `Rp ${(it.unitPrice * it.quantity).toLocaleString('id-ID')}`
          }`
      )
      .join('\n');

    const waMessage = [
      `Halo Kasir Bengkel Bintang Uli Motor, saya ingin konfirmasi ${isGuestPreOrder ? 'Pre-Order / Tanya Stok' : 'Pesanan'}:`,
      `Kode: ${order.receiptNumber || order.id}`,
      `Nama: ${finalCustomerName}`,
      normalizedPhone ? `No. WA: ${normalizedPhone}` : '',
      vehicleInfo ? `Motor: ${vehicleInfo}` : '',
      '',
      'Daftar Barang:',
      itemLines,
      '',
      `Estimasi Total: Rp ${computedTotal.toLocaleString('id-ID')}`,
      notes ? `Catatan: ${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return NextResponse.json({
      success: true,
      isGuestPreOrder,
      order,
      whatsappUrl: buildWorkshopWhatsAppUrl(waMessage),
    });
  } catch (error: unknown) {
    console.error('Order Error:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
