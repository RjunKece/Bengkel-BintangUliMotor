import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import ExcelJS from 'exceljs';

async function buildRestockWorkbook(params: {
  batchCode: string;
  dateStr: string;
  supplier: string;
  statusLabel: string;
  notes?: string | null;
  rows: Array<{
    sku: string;
    name: string;
    category: string;
    currentStock: number;
    statusText: string;
    orderQty: number;
    estimatedPrice: number;
  }>;
}) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Bengkel Bintang Uli Motor';
  wb.created = new Date();

  const ws = wb.addWorksheet('Daftar Belanja Restock', {
    views: [{ state: 'frozen', ySplit: 6 }],
  });

  // Title Block
  ws.mergeCells('A1:I1');
  const titleCell = ws.getCell('A1');
  titleCell.value = 'DAFTAR BELANJA & RESTOCK BARANG — BENGKEL BINTANG ULI MOTOR';
  titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFB8860B' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(1).height = 28;

  ws.mergeCells('A2:I2');
  ws.getCell('A2').value = `Kode Paket: ${params.batchCode}  |  Tanggal: ${params.dateStr}  |  Status: ${params.statusLabel}`;
  ws.getCell('A2').font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF1F2937' } };
  ws.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
  ws.getCell('A2').alignment = { vertical: 'middle', horizontal: 'left' };
  ws.getRow(2).height = 20;

  ws.mergeCells('A3:I3');
  ws.getCell('A3').value = `Agen / Supplier: ${params.supplier || '-'}  |  Catatan: ${params.notes || '-'}`;
  ws.getCell('A3').font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF4B5563' } };
  ws.getRow(3).height = 18;

  ws.getRow(4).height = 10;

  // Header Row (Row 5 + 6? Let's put table header at Row 5 & freeze ySplit: 5)
  ws.views = [{ state: 'frozen', ySplit: 5 }];
  const headers = [
    'No',
    'Kode SKU',
    'Nama Onderdil / Barang',
    'Kategori',
    'Stok Saat Ini',
    'Status Pemeriksaan',
    'Jumlah Pesan (Pcs)',
    'Harga Estimasi (Rp)',
    'Subtotal (Rp)',
  ];
  const headerRow = ws.getRow(5);
  headerRow.values = headers;
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF292524' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    };
  });

  // Data rows starting at Row 6
  const startDataRow = 6;
  params.rows.forEach((r, idx) => {
    const rowNum = startDataRow + idx;
    const row = ws.getRow(rowNum);
    row.values = [
      idx + 1,
      r.sku || '-',
      r.name,
      r.category || 'Umum',
      r.currentStock,
      r.statusText,
      r.orderQty,
      r.estimatedPrice,
      { formula: `G${rowNum}*H${rowNum}`, result: r.orderQty * r.estimatedPrice },
    ];
    row.height = 20;

    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF111827' } };
      if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAFAF8' } };
      }
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      };
      if (colNumber === 1 || colNumber === 5 || colNumber === 7) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else if (colNumber === 8 || colNumber === 9) {
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
        cell.numFmt = '#,##0';
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      }
    });
  });

  const endDataRow = startDataRow + params.rows.length - 1;
  const totalRowNum = endDataRow + 1;
  const totalRow = ws.getRow(totalRowNum);
  ws.mergeCells(`A${totalRowNum}:F${totalRowNum}`);
  totalRow.getCell(1).value = 'TOTAL KESELURUHAN PESANAN';
  totalRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'right' };
  totalRow.getCell(7).value =
    params.rows.length > 0 ? { formula: `SUM(G${startDataRow}:G${endDataRow})` } : 0;
  totalRow.getCell(7).alignment = { vertical: 'middle', horizontal: 'center' };
  totalRow.getCell(8).value = '';
  totalRow.getCell(9).value =
    params.rows.length > 0 ? { formula: `SUM(I${startDataRow}:I${endDataRow})` } : 0;
  totalRow.getCell(9).alignment = { vertical: 'middle', horizontal: 'right' };
  totalRow.getCell(9).numFmt = '"Rp "#,##0';
  totalRow.height = 24;

  for (let c = 1; c <= 9; c++) {
    const cell = totalRow.getCell(c);
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF78350F' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
    cell.border = {
      top: { style: 'medium', color: { argb: 'FFB8860B' } },
      bottom: { style: 'medium', color: { argb: 'FFB8860B' } },
      left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    };
  }

  ws.columns = [
    { width: 6 },
    { width: 16 },
    { width: 34 },
    { width: 18 },
    { width: 14 },
    { width: 22 },
    { width: 18 },
    { width: 20 },
    { width: 20 },
  ];

  const buffer = await wb.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

export async function GET(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const planId = searchParams.get('planId');

    if (planId) {
      const plan = await prisma.purchasePlan.findUnique({
        where: { id: planId },
        include: {
          items: {
            include: {
              product: { include: { category: true } },
            },
          },
        },
      });
      if (!plan) {
        return NextResponse.json({ error: 'Paket restock tidak ditemukan' }, { status: 404 });
      }

      const statusLabel =
        plan.status === 'received'
          ? 'SUDAH SAMPAI & DISUSUN'
          : plan.status === 'ordered'
          ? 'SEDANG DIPESAN'
          : 'RENCANA BELANJA';

      const rows = plan.items.map((it) => ({
        sku: it.product?.sku || '-',
        name: it.name,
        category: it.product?.category?.name || 'Onderdil',
        currentStock: it.product?.stock ?? 0,
        statusText:
          plan.status === 'received' ? 'Sudah Disusun' : 'Sedang Dipesan',
        orderQty: it.quantity,
        estimatedPrice: it.estimatedPrice || 0,
      }));

      const code = plan.batchCode || `PO-${plan.id.slice(-6).toUpperCase()}`;
      const buf = await buildRestockWorkbook({
        batchCode: code,
        dateStr: new Date(plan.date).toLocaleDateString('id-ID', { dateStyle: 'long' }),
        supplier: plan.supplier || 'Distributor Bengkel',
        statusLabel,
        notes: plan.notes,
        rows,
      });

      return new NextResponse(buf, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="Restock_${code}_BintangUliMotor.xlsx"`,
        },
      });
    }

    // Export all empty/low stock items snapshot if no planId given
    const products = await prisma.product.findMany({
      where: { isActive: true, sku: { not: 'JASA-SERVIS-POS' } },
      include: { category: true },
      orderBy: [{ stock: 'asc' }, { name: 'asc' }],
    });
    const needed = products.filter((p) => p.stock <= p.minimumStock);
    const todayStr = new Date().toISOString().slice(0, 10);

    const buf = await buildRestockWorkbook({
      batchCode: `REKAP-STOK-${todayStr}`,
      dateStr: new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }),
      supplier: 'Daftar Stok Kosong & Menipis',
      statusLabel: 'REKAP KEBUTUHAN RESTOCK',
      notes: 'Otomatis merangkum barang dengan stok kosong atau menipis.',
      rows: needed.map((p) => ({
        sku: p.sku || '-',
        name: p.name,
        category: p.category?.name || 'Umum',
        currentStock: p.stock,
        statusText:
          p.stockInspectionStatus === 'ordered'
            ? 'Sedang Dipesan'
            : p.stockInspectionStatus === 'left_empty'
            ? 'Dibiarkan Kosong'
            : p.stock <= 0
            ? 'Kosong (Belum Diperiksa)'
            : 'Menipis',
        orderQty: Math.max(5, p.minimumStock * 2 - p.stock),
        estimatedPrice: Math.round(p.price * 0.75),
      })),
    });

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="Stok_Perlu_Pesan_${todayStr}.xlsx"`,
      },
    });
  } catch (error) {
    console.error('Restock Export GET Error:', error);
    return NextResponse.json({ error: 'Gagal membuat file Excel' }, { status: 500 });
  }
}
