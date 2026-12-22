import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    const body = await req.json();
    const { productId, productName, vehicle } = body;

    if (!productId || !productName) {
      return NextResponse.json({ error: 'Missing product details' }, { status: 400 });
    }

    const customerName = session ? session.name : 'Guest';

    // Notify admins (kulakan) and cashiers (info rak kosong)
    const staff = await prisma.user.findMany({ where: { role: { in: ['admin', 'cashier'] } } });
    if (staff.length > 0) {
      await prisma.notification.createMany({
        data: staff.map((s) => ({
          recipientId: s.id,
          type: 'STOCK_EMPTY_REQUEST',
          title: 'Permintaan Barang Kosong',
          message: `${customerName} mencari ${productName} ${vehicle ? `untuk ${vehicle}` : ''}`,
          targetUrl: s.role === 'cashier' ? '/dashboard/cashier/orders' : '/dashboard/admin/inventory',
          priority: 'high',
        })),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Stock Request Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
