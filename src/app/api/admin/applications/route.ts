import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import mongoose from 'mongoose';
import { ADMIN_COOKIE, verifyAdminToken } from '@/lib/session';
import { connectDB } from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  try {
    const token = (await cookies()).get(ADMIN_COOKIE)?.value;
    const session = token ? await verifyAdminToken(token) : null;

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const status = req.nextUrl.searchParams.get('status');
    await connectDB();
    const db = mongoose.connection.db;

    if (!db) {
      return NextResponse.json(
        { error: 'Database not connected' },
        { status: 500 }
      );
    }

    const query: Record<string, unknown> = {};
    if (status && status !== 'all') {
      // Case-insensitive match for "shortlisted", "Shortlisted", "SHORTLISTED", etc.
      query.status = { $regex: new RegExp(`^${status.trim()}$`, 'i') };
    }

    const applications = await db
      .collection('applications')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}