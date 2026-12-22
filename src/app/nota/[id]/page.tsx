import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import ReceiptPrintableView, { ReceiptPayload } from '@/components/ReceiptPrintableView';

export default async function PublicNotaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: true } },
    },
  });

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h1 className="text-xl font-bold text-foreground">Nota Tidak Ditemukan</h1>
        <p className="text-sm text-muted">
          Kode nota tidak valid atau transaksi sudah dihapus dari sistem.
        </p>
        <Link href="/" className="btn-primary inline-flex items-center gap-2 text-xs py-2.5 px-4">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
        </Link>
      </div>
    );
  }

  let parsed: Partial<ReceiptPayload> | null = null;
  if (order.receiptDetails) {
    try {
      parsed = JSON.parse(order.receiptDetails);
    } catch {}
  }

  const catalogFallback = order.items
    .filter((it) => it.product?.sku !== 'JASA-SERVIS-POS')
    .map((it) => ({
      name: it.product?.name || 'Sparepart Bengkel',
      sku: it.product?.sku || null,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      subtotal: it.quantity * it.unitPrice,
    }));

  const serviceFallback = order.items
    .filter((it) => it.product?.sku === 'JASA-SERVIS-POS')
    .map((it) => ({
      name: 'Jasa Servis & Pasang Bengkel',
      difficulty: 'ringan',
      fee: it.unitPrice * it.quantity,
    }));

  const itemsSubtotalFallback = catalogFallback.reduce((s, x) => s + x.subtotal, 0);
  const servicesSubtotalFallback = serviceFallback.reduce((s, x) => s + x.fee, 0);

  const receipt: ReceiptPayload = {
    orderId: order.id,
    receiptNumber:
      parsed?.receiptNumber || order.receiptNumber || `BUM-${order.id.slice(-6).toUpperCase()}`,
    issuedAt: parsed?.issuedAt || order.createdAt.toISOString(),
    customerName: order.customerName || 'Pelanggan Bengkel',
    customerPhone: order.customerPhone || '-',
    cashierName: parsed?.cashierName || 'Kasir Meja Depan',
    mechanicName: parsed?.mechanicName || order.mechanicName || 'Tim Mekanik Bengkel',
    vehicleInfo: parsed?.vehicleInfo || order.vehicleInfo || '',
    motorCondition: parsed?.motorCondition || order.motorCondition || '',
    catalogItems: parsed?.catalogItems || catalogFallback,
    manualItems: parsed?.manualItems || [],
    services: parsed?.services || serviceFallback,
    difficultyLevel: parsed?.difficultyLevel || 'ringan',
    installFeePercent: parsed?.installFeePercent ?? 0,
    installFeeBaseMode: parsed?.installFeeBaseMode || 'items',
    installFeeBase: parsed?.installFeeBase ?? itemsSubtotalFallback,
    installFeeAmount: parsed?.installFeeAmount ?? 0,
    itemsSubtotal: parsed?.itemsSubtotal ?? itemsSubtotalFallback,
    servicesSubtotal: parsed?.servicesSubtotal ?? servicesSubtotalFallback,
    extraAdjustment: parsed?.extraAdjustment ?? 0,
    adjustmentNote: parsed?.adjustmentNote || '',
    grandTotal: parsed?.grandTotal ?? order.total,
    paymentMethod: parsed?.paymentMethod || order.paymentMethod || 'Tunai',
    paidAmount: parsed?.paidAmount ?? order.paidAmount ?? order.total,
    changeAmount: parsed?.changeAmount ?? order.changeAmount ?? 0,
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-10 space-y-6 print:p-0 print:max-w-none">
      <div className="print:hidden flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Beranda Bengkel Bintang Uli Motor
        </Link>
        <span className="text-xs text-muted font-mono">Nota Digital Resmi</span>
      </div>

      <ReceiptPrintableView receipt={receipt} showShareActions={true} />
    </div>
  );
}
