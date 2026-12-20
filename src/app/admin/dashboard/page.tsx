import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Application, Job } from '@/models';
import { ADMIN_COOKIE, verifyAdminToken } from '@/lib/session';
import { PublishJobForm, StatusSelector, CreateEmployerForm } from './AdminControls';

interface AdminApp {
  _id: string;
  referenceId: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  positionApplied: string;
  experienceYears?: string;
  totalExperience?: number;
  resumeUrl: string;
  status: string;
}

async function AdminWorkspace() {
  await connection();
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const admin = await verifyAdminToken(token);

  if (!admin) {
    redirect('/admin/login');
  }

  await connectDB();
  const [rawApps, jobCount] = await Promise.all([
    Application.find({}).sort({ createdAt: -1 }).lean(),
    Job.countDocuments({ status: 'Published' }),
  ]);

  const applications: AdminApp[] = JSON.parse(JSON.stringify(rawApps));

  return (
    <div className="space-y-8">
      {/* Top KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">Active Published Jobs</p>
          <p className="text-2xl font-extrabold text-blue-600 mt-1">{jobCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">Total Applicants</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{applications.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">Shortlisted</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            {applications.filter((a) => a.status === 'Shortlisted').length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">Selected / Hired</p>
          <p className="text-2xl font-extrabold text-indigo-600 mt-1">
            {applications.filter((a) => a.status === 'Selected').length}
          </p>
        </div>
      </div>

      {/* Main 2-Column HR Layout */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4">
          <PublishJobForm />
          <CreateEmployerForm />
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Candidate Applications Pipeline
              </h2>
              <p className="text-xs text-slate-500">
                Changing a candidate&apos;s stage updates their live tracker immediately
              </p>
            </div>
          </div>

          {applications.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No candidate applications yet. Publish a job on the left and apply via /careers!
            </p>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div
                  key={app._id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                        {app.referenceId}
                      </span>
                      <span className="text-xs font-bold text-blue-600">{app.positionApplied}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{app.fullName}</h3>
                    <p className="text-xs text-slate-500">
                      {app.email} • {app.mobileNumber} • Exp:{' '}
                      {app.experienceYears || `${app.totalExperience ?? 0} yrs`}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                      >
                        Resume ↗
                      </a>
                    )}
                    <StatusSelector applicationId={app._id} currentStatus={app.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <main className="min-h-screen bg-[#f8f9fa] text-slate-900">
      <header className="bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-emerald-500 text-slate-950 font-extrabold flex items-center justify-center">
              TB
            </span>
            <span className="text-lg font-extrabold">TalentBridge Employer ATS</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/careers" className="text-xs font-semibold text-slate-300 hover:text-white">
              View Live Job Board ↗
            </Link>
            <form action="/api/admin/logout" method="POST">
              <button
                type="submit"
                className="px-4 py-1.5 rounded-full border border-slate-700 text-xs font-bold hover:bg-slate-800"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 py-8">
        <Suspense fallback={<div className="text-slate-500">Loading HR workspace...</div>}>
          <AdminWorkspace />
        </Suspense>
      </section>
    </main>
  );
}