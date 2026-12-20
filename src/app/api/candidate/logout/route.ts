import { NextResponse } from 'next/server';
import { CANDIDATE_COOKIE } from '@/lib/session';

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL('/', req.url), { status: 303 });
  res.cookies.delete(CANDIDATE_COOKIE);
  return res;
}