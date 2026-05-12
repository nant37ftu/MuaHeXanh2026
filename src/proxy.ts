import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const SESSION_COOKIE = 'mhx_session';
const PUBLIC_PATHS = ['/login', '/_next', '/favicon.ico', '/api/health'];

async function isValidSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = process.env.SESSION_SECRET;
  if (!secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ['HS256'] });
    return true;
  } catch {
    return false;
  }
}

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Always allow public paths
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    // If logged in and visiting /login → bounce to dashboard
    if (pathname === '/login') {
      const ok = await isValidSession(req.cookies.get(SESSION_COOKIE)?.value);
      if (ok) return NextResponse.redirect(new URL('/dashboard', req.url));
    }
    return NextResponse.next();
  }

  // Protected route — require session
  const ok = await isValidSession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!ok) {
    const url = new URL('/login', req.url);
    if (pathname !== '/') url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api/|_next/static|_next/image|.*\\.png$|.*\\.svg$|.*\\.ico$).*)'],
};
