import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, createSession } from '@/lib/auth';
import { z } from 'zod';

const loginSchema = z.object({
  identifier: z.string().min(1, "Masukkan Nomor WhatsApp atau Email"),
  password: z.string().min(1, "Masukkan Password"),
  returnUrl: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.errors[0].message }, { status: 400 });
    }

    const { identifier, password, returnUrl } = result.data;

    // Find user by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { phone: identifier }
        ]
      }
    });

    if (!user) {
      return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 401 });
    }

    const isValidPassword = await verifyPassword(password, user.password);

    if (!isValidPassword) {
      return NextResponse.json({ error: "Password salah" }, { status: 401 });
    }

    // Create session
    await createSession(user.id, user.role, user.name);

    // Strict role-isolated post-login destination
    let redirect = '/';
    if (user.role === 'admin') {
      redirect =
        returnUrl && returnUrl.startsWith('/dashboard/admin')
          ? returnUrl
          : '/dashboard/admin';
    } else if (user.role === 'cashier') {
      redirect =
        returnUrl && returnUrl.startsWith('/dashboard/cashier')
          ? returnUrl
          : '/dashboard/cashier';
    } else {
      redirect =
        returnUrl && !returnUrl.startsWith('/dashboard')
          ? returnUrl
          : '/';
    }

    return NextResponse.json({ success: true, redirect, role: user.role });
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan internal server" }, { status: 500 });
  }
}
