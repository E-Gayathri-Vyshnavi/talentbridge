import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Job } from '@/models';

interface JobItem {
  _id: string;
  slug: string;
  title: string;
  companyName?: string;
  department: string;
  location: string;
  experienceRange: string;
  salaryRange?: string;
  description: string;
}

interface SearchFilters {
  q?: string;
  loc?: string;
  exp?: string;
  dept?: string;
  company?: string;
  salary?: string;
}

async function FilteredJobsList({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<SearchFilters>;
}) {
  await connection();
  const params = await searchParamsPromise;
  await connectDB();

  const query: Record<string, unknown> = { status: 'Published' };
  if (params.q) {
    query.$or = [
      { title: { $regex: params.q, $options: 'i' } },
      { description: { $regex: params.q, $options: 'i' } },
    ];
  }
  if (params.loc) {
    query.location = { $regex: params.loc, $options: 'i' };
  }
  if (params.exp) {
    query.experienceRange = { $regex: params.exp, $options: 'i' };
  }
  if (params.dept) {
    query.department = { $regex: params.dept, $options: 'i' };
  }
  if (params.company) {
    query.companyName = { $regex: params.company, $options: 'i' };
  }
  if (params.salary) {
    query.salaryRange = { $regex: params.salary, $options: 'i' };
  }

  const rawJobs = await Job.find(query).sort({ createdAt: -1 }).lean();
  const jobs: JobItem[] = JSON.parse(JSON.stringify(rawJobs));

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Naukri-style Left Filter Sidebar */}
      <aside className="lg:col-span-3">
        <form
          action="/careers"
          method="GET"
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4 sticky top-20"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-bold text-slate-900 text-sm">All Filters</h2>
            <Link href="/careers" className="text-xs font-semibold text-blue-600 hover:underline">
              Clear all
            </Link>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Role / Skills</label>
            <input
              type="text"
              name="q"
              defaultValue={params.q || ''}
              placeholder="e.g. React, Engineer"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Company</label>
            <input
              type="text"
              name="company"
              defaultValue={params.company || ''}
              placeholder="e.g. Acme Tech"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Salary / Payment Package
            </label>
            <select
              name="salary"
              defaultValue={params.salary || ''}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              <option value="">Any Package</option>
              <option value="3">₹3 - 6 LPA</option>
              <option value="6">₹6 - 12 LPA</option>
              <option value="12">₹12 - 20 LPA</option>
              <option value="20">₹20+ LPA</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
            <input
              type="text"
              name="loc"
              defaultValue={params.loc || ''}
              placeholder="e.g. Hyderabad, Remote"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Experience</label>
            <select
              name="exp"
              defaultValue={params.exp || ''}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              <option value="">Any Experience</option>
              <option value="Fresher">Fresher (0-1 Yr)</option>
              <option value="2">2 - 5 Years</option>
              <option value="5">5+ Years</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
          >
            Apply Filters
          </button>
        </form>
      </aside>

      {/* Job Cards Feed */}
      <div className="lg:col-span-9 space-y-4">
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>
            Showing <strong className="text-slate-900">{jobs.length}</strong> verified direct opening(s)
          </span>
        </div>

        {jobs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <h3 className="text-lg font-bold text-slate-800">No matching jobs found</h3>
            <p className="text-sm text-slate-500 mt-1">
              Reset filters to view all active openings or log in to HR Admin to publish new roles.
            </p>
            <Link
              href="/careers"
              className="inline-block mt-4 px-5 py-2 rounded-full bg-blue-600 text-white text-xs font-bold"
            >
              Reset All Filters
            </Link>
          </div>
        ) : (
          jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs hover:shadow-md hover:border-blue-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    ✓ Direct HR
                  </span>
                </div>
                <p className="text-xs font-semibold text-blue-600 mt-0.5">
                  {job.companyName || 'TalentBridge Partner'} • {job.department}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-3">
                  <span>
                    <strong>Exp:</strong> {job.experienceRange}
                  </span>
                  <span>|</span>
                  <span className="text-emerald-700 font-semibold">
                    <strong>Package:</strong> {job.salaryRange || '₹6 - 12 LPA'}
                  </span>
                  <span>|</span>
                  <span>
                    <strong>Loc:</strong> {job.location}
                  </span>
                </div>

                <p className="text-sm text-slate-600 mt-3 line-clamp-2">{job.description}</p>
              </div>

              <Link
                href={`/careers/apply/${job.slug}`}
                className="shrink-0 px-6 py-2.5 rounded-full bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition text-center"
              >
                Apply Now
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function CareersPage({
  searchParams,
}: {
  searchParams: Promise<SearchFilters>;
}) {
  return (
    <main className="min-h-screen bg-[#f8f9fa] text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center">
              TB
            </span>
            <span className="text-xl font-extrabold text-blue-950">TalentBridge</span>
          </Link>
          <div className="flex items-center gap-3 text-sm font-semibold">
            <Link href="/track" className="text-slate-600 hover:text-blue-600 hidden sm:inline">
              Track Reference ID
            </Link>
            <Link
              href="/candidate/dashboard"
              className="text-slate-600 hover:text-blue-600 hidden sm:inline"
            >
              My Dashboard
            </Link>
            <Link
              href="/candidate/login"
              className="px-4 py-2 rounded-full border border-blue-600 text-blue-600 hover:bg-blue-50"
            >
              Login
            </Link>
            <Link
              href="/candidate/register"
              className="px-4 py-2 rounded-full bg-[#ff7555] text-white hover:bg-[#f06242]"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <Suspense fallback={<div className="text-slate-500 py-10">Searching open jobs...</div>}>
          <FilteredJobsList searchParamsPromise={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}