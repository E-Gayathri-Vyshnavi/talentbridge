import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { Candidate } from '@/models';
import { CANDIDATE_COOKIE, signCandidateToken } from '@/lib/session';

export async function POST(req: Request) {
  try {
    const { fullName, email, mobileNumber, password } = await req.json();

    if (!fullName || !email || !mobileNumber || !password || password.length < 8) {
      return NextResponse.json(
        { error: 'Please fill all fields. Password must be at least 8 characters.' },
        { status: 400 }
      );
    }

    await connectDB();

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Candidate.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const candidate = await Candidate.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      mobileNumber: mobileNumber.trim(),
      passwordHash,
    });

    const token = await signCandidateToken({
      sub: candidate._id.toString(),
      email: candidate.email,
      fullName: candidate.fullName,
      role: 'candidate',
    });

    const res = NextResponse.json({
      message: 'Account created successfully.',
      candidate: { id: candidate._id, fullName: candidate.fullName, email: candidate.email },
    });

    res.cookies.set(CANDIDATE_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 60, // 60 days
    });

    return res;
  } catch (err) {
    console.error('Candidate register error:', err);
    return NextResponse.json({ error: 'Unable to create account right now.' }, { status: 500 });
  }
}