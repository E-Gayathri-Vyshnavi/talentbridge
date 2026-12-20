import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/mongodb';
import { Application } from '@/models';
import { ADMIN_COOKIE, verifyAdminToken } from '@/lib/session';

const ALLOWED_STATUSES = ['New', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = (await cookies()).get(ADMIN_COOKIE)?.value;
    const admin = await verifyAdminToken(token);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { status } = await req.json();

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid pipeline status.' }, { status: 400 });
    }

    await connectDB();
    const updated = await Application.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Application not found.' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Pipeline stage updated.', status: updated.status });
  } catch (err) {
    console.error('Status update error:', err);
    return NextResponse.json({ error: 'Failed to update status.' }, { status: 500 });
  }
}