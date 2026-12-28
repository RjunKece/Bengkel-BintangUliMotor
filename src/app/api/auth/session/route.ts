import { NextResponse } from 'next/server';
import { verifySession, deleteSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const noCacheHeaders = {
    'Cache-Control': 'private, no-store, no-cache, max-age=0, must-revalidate',
    Pragma: 'no-cache',
  };

  try {
    const session = await verifySession();
    if (!session?.userId) {
      return NextResponse.json({ user: null }, { headers: noCacheHeaders });
    }

    // Verify user still exists and role matches DB so deleted/demoted accounts cannot persist
    const dbUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, role: true, name: true },
    });

    if (!dbUser) {
      await deleteSession();
      return NextResponse.json({ user: null }, { headers: noCacheHeaders });
    }

    return NextResponse.json(
      {
        user: {
          isAuth: true,
          userId: dbUser.id,
          role: dbUser.role,
          name: dbUser.name,
        },
      },
      { headers: noCacheHeaders }
    );
  } catch {
    return NextResponse.json({ user: null }, { headers: noCacheHeaders });
  }
}
