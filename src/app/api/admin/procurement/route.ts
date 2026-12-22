import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { date, supplier, priority, notes, items } = body;

    if (!items?.length) {
      return NextResponse.json({ error: 'Minimal satu item pengadaan' }, { status: 400 });
    }

    const totalEstimated = items.reduce((sum: number, item: any) => sum + ((item.estimatedPrice || 0) * (item.quantity || 0)), 0);

    const plan = await prisma.purchasePlan.create({
      data: {
        adminId: session.userId,
        date: new Date(date || new Date()),
        supplier: supplier || null,
        priority: priority || 'normal',
        totalEstimated,
        notes: notes || null,
        items: {
          create: items.map((item: any) => ({
            name: item.name,
            quantity: parseInt(item.quantity) || 1,
            estimatedPrice: parseFloat(item.estimatedPrice) || 0,
            type: item.type || 'admin_purchase',
          }))
        }
      },
      include: { items: true }
    });

    await prisma.auditLog.create({
      data: { userId: session.userId, action: 'CREATE_PROCUREMENT', entity: 'PurchasePlan', entityId: plan.id, details: `${items.length} items, supplier: ${supplier || 'N/A'}` }
    });

    return NextResponse.json({ success: true, plan });
  } catch (error) {
    console.error("Procurement Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const plans = await prisma.purchasePlan.findMany({
      orderBy: { date: 'desc' },
      include: { items: true, admin: { select: { name: true } } },
    });

    return NextResponse.json({ plans });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, status } = body;

    const plan = await prisma.purchasePlan.update({
      where: { id },
      data: { status }
    });

    return NextResponse.json({ success: true, plan });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
