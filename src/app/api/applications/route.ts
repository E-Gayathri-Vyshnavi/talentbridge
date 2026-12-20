import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import path from 'path';
import { mkdir, writeFile } from 'fs/promises';
import crypto from 'crypto';
import { connectDB } from '@/lib/mongodb';
import { Application, Job } from '@/models';
import { CANDIDATE_COOKIE, verifyCandidateToken } from '@/lib/session';

export async function POST(req: Request) {
  try {
    const token = (await cookies()).get(CANDIDATE_COOKIE)?.value;
    const candidate = await verifyCandidateToken(token);

    if (!candidate) {
      return NextResponse.json(
        { error: 'Please log in as a candidate to apply.' },
        { status: 401 }
      );
    }

    const formData = await req.formData();

    const jobId = String(formData.get('jobId') || formData.get('id') || '').trim();
    const jobSlug = String(formData.get('jobSlug') || formData.get('slug') || '').trim();
    const positionApplied = String(formData.get('positionApplied') || '').trim();
    const fullName = String(formData.get('fullName') || candidate.name || '').trim();
    const email = String(formData.get('email') || candidate.email || '')
      .trim()
      .toLowerCase();
    const mobileNumber = String(formData.get('mobileNumber') || '').trim();
    const currentLocation = String(formData.get('currentLocation') || '').trim();
    const educationalQualifications = String(
      formData.get('educationalQualifications') || ''
    ).trim();
    const totalExperienceRaw =
      formData.get('totalExperience') ?? formData.get('experienceYears');
    const relevantExperienceRaw =
      formData.get('relevantExperience') ?? formData.get('experienceYears');
    const noticePeriod = String(formData.get('noticePeriod') || '').trim();
    const currentPreviousEmployer = String(
      formData.get('currentPreviousEmployer') || ''
    ).trim();
    const currentSalary = String(formData.get('currentSalary') || '').trim();
    const expectedSalary = String(formData.get('expectedSalary') || '').trim();
    const additionalComments = String(formData.get('additionalComments') || '').trim();
    const resumeFile = formData.get('resume') as File | null;

    if (!fullName || !email || !mobileNumber) {
      return NextResponse.json(
        { error: 'Full name, email, and mobile number are required.' },
        { status: 400 }
      );
    }

    await connectDB();

    let job = null;
    if (jobId && jobId !== 'undefined' && jobId !== 'null' && mongoose.Types.ObjectId.isValid(jobId)) {
      job = await Job.findById(jobId);
    }
    if (!job && jobSlug && jobSlug !== 'undefined') {
      job = await Job.findOne({ slug: jobSlug });
    }
    if (!job && positionApplied) {
      job = await Job.findOne({ title: positionApplied });
    }

    if (!job || job.status !== 'Published') {
      return NextResponse.json(
        { error: 'Job not found. Please refresh the job page and try again.' },
        { status: 404 }
      );
    }

    const existing = await Application.findOne({
      candidateId: candidate.sub,
      jobId: job._id,
    });

    if (existing) {
      return NextResponse.json(
        {
          error: `You have already applied for this role. Reference ID: ${existing.referenceId}`,
        },
        { status: 409 }
      );
    }

    let resumeUrl = '';
    if (resumeFile && resumeFile.size > 0) {
      const bytes = await resumeFile.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const ext = path.extname(resumeFile.name) || '.pdf';
      const safeName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');

      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, safeName), buffer);

      resumeUrl = `/uploads/${safeName}`;
    } else {
      return NextResponse.json(
        { error: 'Please upload your resume (PDF or DOC/DOCX).' },
        { status: 400 }
      );
    }

    const year = new Date().getFullYear();
    const randomSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const referenceId = `TB-${year}-${randomSuffix}`;

    const application = await Application.create({
      referenceId,
      candidateId: candidate.sub,
      jobId: job._id,
      positionApplied: job.title,
      fullName,
      email,
      mobileNumber,
      currentLocation: currentLocation || 'India',
      educationalQualifications: educationalQualifications || 'Not specified',
      totalExperience: Number(totalExperienceRaw) || 0,
      relevantExperience: Number(relevantExperienceRaw) || 0,
      currentPreviousEmployer: currentPreviousEmployer || undefined,
      currentSalary: currentSalary || undefined,
      expectedSalary: expectedSalary || undefined,
      noticePeriod: noticePeriod || 'Immediate / Negotiable',
      additionalComments: additionalComments || undefined,
      resumeUrl,
      status: 'New',
    });

    return NextResponse.json(
      {
        message: 'Application submitted successfully!',
        referenceId: application.referenceId,
        application,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error('Submit application error:', err);
    const message = err instanceof Error ? err.message : 'Failed to submit application.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}