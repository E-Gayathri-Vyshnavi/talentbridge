import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import mongoose from 'mongoose';
import { ADMIN_COOKIE, verifyAdminToken } from '@/lib/session';
import { connectDB } from '@/lib/mongodb';

export async function GET() {
  try {
    const token = (await cookies()).get(ADMIN_COOKIE)?.value;
    const session = token ? await verifyAdminToken(token) : null;

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const db = mongoose.connection.db;

    if (!db) {
      return NextResponse.json(
        { error: 'Database not connected' },
        { status: 500 }
      );
    }

    const jobs = await db
      .collection('jobs')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ jobs });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = (await cookies()).get(ADMIN_COOKIE)?.value;
    const session = token ? await verifyAdminToken(token) : null;

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, department, location, type, description, salary, slug } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Job title is required' },
        { status: 400 }
      );
    }

    const generatedSlug =
      slug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') +
        '-' +
        Date.now().toString().slice(-4);

    await connectDB();
    const db = mongoose.connection.db;

    if (!db) {
      return NextResponse.json(
        { error: 'Database not connected' },
        { status: 500 }
      );
    }

    const newJob = {
      title,
      slug: generatedSlug,
      department: department || '',
      location: location || '',
      type: type || 'Full-time',
      description: description || '',
      salary: salary || '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('jobs').insertOne(newJob);

    return NextResponse.json(
      { success: true, job: { ...newJob, _id: result.insertedId } },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json(
      { error: 'Failed to create job' },
      { status: 500 }
    );
  }
}