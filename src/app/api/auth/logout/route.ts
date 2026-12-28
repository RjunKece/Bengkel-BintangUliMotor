import { NextResponse } from 'next/server';
import { deleteSession } from '@/lib/auth';

function buildLogoutResponse(req: Request) {
  const origin = process.env.NEXT_PUBLIC_BASE_URL || new URL(req.url).origin || 'http://localhost:3000';
  const res = NextResponse.redirect(new URL('/?loggedOut=1', origin));
  res.cookies.set('session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/',
    sameSite: 'lax',
  });
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.headers.set('Pragma', 'no-cache');
  res.headers.set('Clear-Site-Data', '"cache", "storage"');
  return res;
}

export async function POST(req: Request) {
  await deleteSession();
  return buildLogoutResponse(req);
}

export async function GET(req: Request) {
  await deleteSession();
  return buildLogoutResponse(req);
}
