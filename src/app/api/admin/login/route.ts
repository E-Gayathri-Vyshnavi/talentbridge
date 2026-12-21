import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { Admin } from '@/models';
import { ADMIN_COOKIE, signAdminToken } from '@/lib/session';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    await connectDB();
    const normalizedEmail = email.trim().toLowerCase();

    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD;

    let admin = await Admin.findOne({ email: normalizedEmail });

    // 1. Allow master Admin from .env.local to always sign in
    if (envEmail && envPassword && normalizedEmail === envEmail && password === envPassword) {
      if (!admin) {
        const passwordHash = await bcrypt.hash(envPassword, 12);
        admin = await Admin.create({
          fullName: 'Master Admin',
          email: envEmail,
          passwordHash,
        });
      }
    } else if (!admin) {
      // 2. Bootstrap first HR Admin if DB is completely empty
      const totalAdmins = await Admin.countDocuments();
      if (totalAdmins === 0) {
        const passwordHash = await bcrypt.hash(password, 12);
        admin = await Admin.create({
          fullName: 'Lead HR Recruiter',
          email: normalizedEmail,
          passwordHash,
        });
      } else {
        return NextResponse.json({ error: 'Invalid recruiter credentials.' }, { status: 401 });
      }
    } else {
      const storedHash = admin.passwordHash || admin.password;
      if (!storedHash) {
        return NextResponse.json(
          { error: 'Existing admin account has no passwordHash field in MongoDB.' },
          { status: 500 }
        );
      }
      const valid = await bcrypt.compare(password, storedHash);
      if (!valid) {
        return NextResponse.json({ error: 'Invalid recruiter credentials.' }, { status: 401 });
      }
    }

    const token = await signAdminToken({
      sub: admin._id.toString(),
      email: admin.email,
      name: admin.fullName || admin.name || 'HR Recruiter',
      role: 'admin',
    });

    const res = NextResponse.json({ message: 'HR session started.' });
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (err: unknown) {
    console.error('Admin login error:', err);
    const message = err instanceof Error ? err.message : 'Authentication failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}