import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const secretKey = process.env.JWT_SECRET || 'bintang_uji_motor_super_secret_key_2026_xoxo';
const key = new TextEncoder().encode(secretKey);

const protectedRoutes = ['/account', '/dashboard/worker', '/dashboard/cashier', '/dashboard/admin'];
const publicOnlyRoutes = ['/login', '/register'];

async function getSessionFromRequest(req: NextRequest) {
  const cookie = req.cookies.get('session')?.value;
  if (!cookie) return null;
  try {
    const { payload } = await jwtVerify(cookie, key, { algorithms: ['HS256'] });
    return payload as { userId: string; role: string; name: string };
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Legacy mechanic portal removed — redirect cleanly to cashier
  if (path.startsWith('/dashboard/worker')) {
    return NextResponse.redirect(new URL('/dashboard/cashier', req.nextUrl));
  }

  const isProtectedRoute = protectedRoutes.some((route) => path.startsWith(route));
  const isPublicOnlyRoute = publicOnlyRoutes.includes(path);

  const session = await getSessionFromRequest(req);

  // Not logged in trying to access protected route → redirect to login & wipe stale cookie
  if (isProtectedRoute && !session) {
    const loginUrl = new URL('/login', req.nextUrl);
    loginUrl.searchParams.set('returnUrl', path);
    const res = NextResponse.redirect(loginUrl);
    res.cookies.delete('session');
    res.headers.set('Cache-Control', 'private, no-store, no-cache, max-age=0, must-revalidate');
    return res;
  }

  // Already logged in trying to access login/register → redirect based on role
  if (isPublicOnlyRoute && session) {
    let target = '/';
    if (session.role === 'admin') {
      target = '/dashboard/admin';
    } else if (session.role === 'cashier') {
      target = '/dashboard/cashier';
    }
    const res = NextResponse.redirect(new URL(target, req.nextUrl));
    res.headers.set('Cache-Control', 'private, no-store, no-cache, max-age=0, must-revalidate');
    return res;
  }

  // Role guard — prevent cross-role access
  if (session && isProtectedRoute) {
    if (path.startsWith('/dashboard/admin') && session.role !== 'admin') {
      return NextResponse.rewrite(new URL('/unauthorized', req.nextUrl));
    }
    if (path.startsWith('/dashboard/cashier') && !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.rewrite(new URL('/unauthorized', req.nextUrl));
    }
    if (path.startsWith('/account') && session.role !== 'buyer') {
      return NextResponse.rewrite(new URL('/unauthorized', req.nextUrl));
    }
  }

  const response = NextResponse.next();
  if (isProtectedRoute) {
    // Prevent browser back-button or proxy cache from displaying previous actor pages after logout
    response.headers.set('Cache-Control', 'private, no-store, no-cache, max-age=0, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
  }
  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
