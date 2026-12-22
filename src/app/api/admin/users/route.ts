import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession, hashPassword } from '@/lib/auth';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, phone: true, email: true, role: true, createdAt: true },
    });

    return NextResponse.json({ users });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Admin creates worker/admin accounts
export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone, email, password, role } = body;

    if (!name || !phone || !password || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!['cashier', 'admin', 'buyer'].includes(role)) {
      return NextResponse.json({ error: 'Peran hanya mendukung admin, cashier, atau buyer' }, { status: 400 });
    }

    // Check existing
    const existing = await prisma.user.findFirst({
      where: { OR: [{ phone }, ...(email ? [{ email }] : [])] }
    });

    if (existing) {
      return NextResponse.json({ error: 'Nomor atau email sudah terdaftar' }, { status: 400 });
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: { name, phone, email: email || undefined, password: hashedPassword, role },
    });

    await prisma.auditLog.create({
      data: { userId: session.userId, action: 'CREATE_USER', entity: 'User', entityId: user.id, details: `Created ${role}: ${name}` }
    });

    return NextResponse.json({ success: true, user: { id: user.id, name: user.name, role: user.role } });
  } catch (error) {
    console.error("User Create Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
