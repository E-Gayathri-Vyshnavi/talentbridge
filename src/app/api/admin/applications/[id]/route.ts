import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import mongoose from 'mongoose';
import { ObjectId } from 'mongodb';
import { ADMIN_COOKIE, verifyAdminToken } from '@/lib/session';
import { connectDB } from '@/lib/mongodb';

const ALLOWED_STATUSES = ['applied', 'shortlisted','selected', 'rejected', 'hired'];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = (await cookies()).get(ADMIN_COOKIE)?.value;
    const session = token ? await verifyAdminToken(token) : null;

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const normalizedStatus = String(body.status || '').trim().toLowerCase();

    if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    await connectDB();
    const db = mongoose.connection.db;

    if (!db) {
      return NextResponse.json(
        { error: 'Database not connected' },
        { status: 500 }
      );
    }

    const result = await db.collection('applications').updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: normalizedStatus, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, status: normalizedStatus });
  } catch (error) {
    console.error('Error updating application status:', error);
    return NextResponse.json(
      { error: 'Failed to update status' },
      { status: 500 }
    );
  }
}