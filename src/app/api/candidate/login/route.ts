import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { Candidate } from '@/models';
import { CANDIDATE_COOKIE, signCandidateToken } from '@/lib/session';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    await connectDB();
    const candidate = await Candidate.findOne({ email: email.trim().toLowerCase() });

    if (!candidate) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, candidate.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const token = await signCandidateToken({
      sub: candidate._id.toString(),
      email: candidate.email,
      fullName: candidate.fullName,
      role: 'candidate',
    });

    const res = NextResponse.json({
      message: 'Signed in successfully.',
      candidate: { id: candidate._id, fullName: candidate.fullName, email: candidate.email },
    });

    res.cookies.set(CANDIDATE_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 60,
    });

    return res;
  } catch (err) {
    console.error('Candidate login error:', err);
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}