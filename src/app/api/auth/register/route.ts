import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, createSession } from '@/lib/auth';
import { z } from 'zod';

const registerSchema = z.object({
  name: z.string().min(2, "Nama terlalu pendek"),
  phone: z.string().min(8, "Nomor WhatsApp tidak valid"),
  email: z.string().email("Email tidak valid").optional().or(z.literal('')),
  password: z.string().min(6, "Password minimal 6 karakter"),
  address: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.errors[0].message }, { status: 400 });
    }

    const { name, phone, email, password, address } = result.data;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { phone },
          ...(email ? [{ email }] : [])
        ]
      }
    });

    if (existingUser) {
      return NextResponse.json({ error: "Nomor WhatsApp atau Email sudah terdaftar" }, { status: 400 });
    }

    const hashedPassword = await hashPassword(password);

    // Default role is 'buyer'
    const user = await prisma.user.create({
      data: {
        name,
        phone,
        email: email || undefined,
        password: hashedPassword,
        role: 'buyer',
        profile: address ? {
          create: { address }
        } : undefined
      }
    });

    // Create session
    await createSession(user.id, user.role, user.name);

    return NextResponse.json({ success: true, redirect: '/dashboard/customer' });
  } catch (error) {
    console.error("Register Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan internal server" }, { status: 500 });
  }
}
