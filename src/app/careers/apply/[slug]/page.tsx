import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Job } from '@/models';
import { CANDIDATE_COOKIE, verifyCandidateToken } from '@/lib/session';
import ApplyForm from './ApplyForm';

interface JobDetail {
  _id: { toString(): string };
  slug: string;
  title: string;
  companyName?: string;
  department: string;
  location: string;
  experienceRange: string;
  salaryRange?: string;
  description: string;
  status: string;
  createdAt?: string | Date;
}

async function ApplyJobContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  await connectDB();

  const rawJob = await Job.findOne({ slug, status: 'Published' }).lean();
  if (!rawJob) {
    notFound();
  }

  const job = rawJob as unknown as JobDetail;

  const token = (await cookies()).get(CANDIDATE_COOKIE)?.value;
  const candidate = await verifyCandidateToken(token);

  return (
    <div className="grid lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Full Job Description */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-8 shadow-2xs space-y-6">
        <div>
          <Link
            href="/careers"
            className="text-xs font-bold text-blue-600 hover:underline"
          >
            ← Back to All Openings
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
            {job.title}
          </h1>
          <p className="text-sm font-semibold text-slate-600 mt-1">
            {job.companyName || 'TalentBridge Partner'} • {job.department}
          </p>
        </div>

        {/* Key Meta Badges */}
        <div className="flex flex-wrap gap-2.5 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700">
            📍 {job.location}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700">
            💼 {job.experienceRange}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700">
            💰 {job.salaryRange || 'Competitive'}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-700">
            🏢 {job.department}
          </span>
        </div>

        {/* Full Description */}
        <div className="border-t border-slate-100 pt-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Full Job Description
          </h2>
          <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {job.description}
          </div>
        </div>
      </div>

      {/* Right Column: Direct Application Form */}
      <div className="lg:col-span-5 lg:sticky lg:top-6">
        {candidate ? (
          <ApplyForm
            jobId={job._id.toString()}
            jobSlug={job.slug}
            jobTitle={job.title}
            defaultName={candidate.name}
            defaultEmail={candidate.email}
          />
        ) : (
          <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 p-8 text-center space-y-4">
            <h2 className="text-lg font-bold">Sign in to Apply Directly</h2>
            <p className="text-xs text-slate-400">
              Sign in or create your TalentBridge candidate account to submit
              your resume and track your live status.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                href="/candidate/login"
                className="px-5 py-2.5 rounded-full bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                Candidate Login
              </Link>
              <Link
                href="/candidate/register"
                className="px-5 py-2.5 rounded-full border border-slate-700 text-white text-xs font-bold hover:bg-slate-800"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ApplyJobPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#f8f9fa] text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-blue-600 text-white font-extrabold flex items-center justify-center">
              TB
            </span>
            <span className="text-lg font-extrabold">TalentBridge</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/careers"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Browse Jobs
            </Link>
            <Link
              href="/candidate/dashboard"
              className="px-4 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 py-10">
        <Suspense
          fallback={
            <div className="text-sm text-slate-500 text-center py-10">
              Loading full job description...
            </div>
          }
        >
          <ApplyJobContent params={params} />
        </Suspense>
      </section>
    </main>
  );
}