import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const employees = await prisma.workshopEmployee.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ employees });
  } catch (error) {
    console.error('Employees GET Error:', error);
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
    const cleanName = body.name?.trim();
    const specialty = body.specialty?.trim() || 'Mekanik Bengkel';

    if (!cleanName || cleanName.length < 2) {
      return NextResponse.json({ error: 'Nama karyawan minimal 2 karakter' }, { status: 400 });
    }

    const existing = await prisma.workshopEmployee.findUnique({
      where: { name: cleanName },
    });
    if (existing) {
      return NextResponse.json({ error: `Karyawan "${cleanName}" sudah terdaftar` }, { status: 400 });
    }

    const employee = await prisma.workshopEmployee.create({
      data: { name: cleanName, specialty, isActive: true },
    });

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: 'ADD_WORKSHOP_EMPLOYEE',
        entity: 'WorkshopEmployee',
        entityId: employee.id,
        details: `${cleanName} (${specialty})`,
      },
    });

    return NextResponse.json({ success: true, employee });
  } catch (error) {
    console.error('Employees POST Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
