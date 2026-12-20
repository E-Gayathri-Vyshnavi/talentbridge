import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { connectDB } from '@/lib/mongodb';
import { Admin } from '@/models';
import { ADMIN_COOKIE, verifyAdminToken } from '@/lib/session';

export async function POST(req: Request) {
  try {
    // Only an authenticated Admin can create Employer accounts
    const token = (await cookies()).get(ADMIN_COOKIE)?.value;
    const currentAdmin = await verifyAdminToken(token);
    if (!currentAdmin) {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 401 });
    }

    const { name, companyName, email, fixedPassword } = await req.json();

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Recruiter name and email are required.' },
        { status: 400 }
      );
    }

    await connectDB();
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await Admin.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json(
        { error: 'An employer account with this email already exists.' },
        { status: 409 }
      );
    }

    // Use the Admin's fixed password OR auto-generate a secure temporary password
    const plainPassword =
      fixedPassword && fixedPassword.trim().length >= 6
        ? fixedPassword.trim()
        : `TB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const passwordHash = await bcrypt.hash(plainPassword, 12);

    const employer = await Admin.create({
      fullName: name.trim(),
      companyName: (companyName || '').trim(),
      email: normalizedEmail,
      passwordHash,
    });

    return NextResponse.json({
      message: 'Employer credentials generated successfully.',
      credentials: {
        name: employer.fullName,
        companyName: employer.companyName,
        email: employer.email,
        password: plainPassword,
      },
    });
  } catch (err) {
    console.error('Create employer error:', err);
    return NextResponse.json({ error: 'Failed to generate employer account.' }, { status: 500 });
  }
}