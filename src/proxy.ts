import { NextRequest, NextResponse } from 'next/server';
import {
  CANDIDATE_COOKIE,
  ADMIN_COOKIE,
  verifyCandidateToken,
  verifyAdminToken,
} from '@/lib/session';

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isCandidateAuthPage =
    pathname === '/candidate/login' || pathname === '/candidate/register';
  const isCandidateProtected =
    (pathname.startsWith('/candidate') && !isCandidateAuthPage) ||
    pathname.startsWith('/careers/apply');

  if (isCandidateProtected) {
    const token = req.cookies.get(CANDIDATE_COOKIE)?.value;
    const candidate = await verifyCandidateToken(token);
    if (!candidate) {
      const loginUrl = new URL('/candidate/login', req.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = req.cookies.get(ADMIN_COOKIE)?.value;
    const admin = await verifyAdminToken(token);
    if (!admin) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }

   if (
      (pathname.startsWith('/admin/settings') || pathname.startsWith('/admin/audit-logs')) &&
      String(admin.role).toUpperCase() === 'RECRUITER'
    ) {
      return NextResponse.redirect(new URL('/admin/dashboard?error=forbidden', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/candidate/:path*', '/careers/apply/:path*', '/admin/:path*'],
};