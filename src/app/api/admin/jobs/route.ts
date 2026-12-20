import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { connectDB } from '@/lib/mongodb';
import { Job } from '@/models';
import { ADMIN_COOKIE, verifyAdminToken } from '@/lib/session';

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function POST(req: Request) {
  try {
    const token = (await cookies()).get(ADMIN_COOKIE)?.value;
    const admin = await verifyAdminToken(token);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in as HR/Admin.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      title,
      companyName,
      department,
      location,
      experienceRange,
      salaryRange,
      description,
      status = 'Published',
    } = body;

    if (!title || !companyName || !department || !location || !experienceRange || !description) {
      return NextResponse.json(
        { error: 'Please fill in all required job fields including the full description.' },
        { status: 400 }
      );
    }

    await connectDB();

    const baseSlug = slugify(`${title}-${companyName}`);
    const uniqueSuffix = crypto.randomBytes(2).toString('hex');
    const slug = `${baseSlug}-${uniqueSuffix}`;

    const job = await Job.create({
      slug,
      title: String(title).trim(),
      companyName: String(companyName).trim(),
      department: String(department).trim(),
      location: String(location).trim(),
      experienceRange: String(experienceRange).trim(),
      salaryRange: String(salaryRange || 'Competitive').trim(),
      description: String(description).trim(),
      status: status === 'Draft' ? 'Draft' : 'Published',
      createdBy: admin.sub,
    });

    return NextResponse.json(
      { message: 'Job published successfully!', job },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error('Create job error:', err);
    const message = err instanceof Error ? err.message : 'Failed to publish job.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}