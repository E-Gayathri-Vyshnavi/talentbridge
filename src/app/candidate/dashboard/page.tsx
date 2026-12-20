import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Application, Job } from '@/models';
import { CANDIDATE_COOKIE, verifyCandidateToken } from '@/lib/session';

interface AppRecord {
  _id: string;
  referenceId: string;
  positionApplied: string;
  companyName?: string;
  status: string;
  createdAt: string;
}

interface JobRecord {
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

interface DashboardSearchParams {
  tab?: string;
  company?: string;
  salary?: string;
  q?: string;
}

async function NaukriCandidateWorkspace({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<DashboardSearchParams>;
}) {
  await connection();
  const params = await searchParamsPromise;
  const activeTab = params.tab === 'applications' ? 'applications' : 'jobs';

  const token = (await cookies()).get(CANDIDATE_COOKIE)?.value;
  const candidate = await verifyCandidateToken(token);

  if (!candidate) {
    redirect('/candidate/login');
  }

  await connectDB();

  // 1. Fetch Candidate's Submitted Applications
  const rawApps = await Application.find({ candidateId: candidate.sub })
    .sort({ createdAt: -1 })
    .lean();
  const applications: AppRecord[] = JSON.parse(JSON.stringify(rawApps));
  const appliedTitles = new Set(applications.map((a) => a.positionApplied));

  // 2. Build Filter Query for Recommended Jobs (Companies + Salary/Payment + Keyword)
  const jobQuery: Record<string, unknown> = { status: 'Published' };
  if (params.q) {
    jobQuery.$or = [
      { title: { $regex: params.q, $options: 'i' } },
      { department: { $regex: params.q, $options: 'i' } },
    ];
  }
  if (params.company) {
    jobQuery.companyName = { $regex: params.company, $options: 'i' };
  }
  if (params.salary) {
    jobQuery.salaryRange = { $regex: params.salary, $options: 'i' };
  }

  const rawJobs = await Job.find(jobQuery).sort({ createdAt: -1 }).lean();
  const jobs: JobRecord[] = JSON.parse(JSON.stringify(rawJobs));

  // Extract distinct companies from all published jobs for quick filter checkboxes/pills
  const allPublished = await Job.find({ status: 'Published' }).select('companyName').lean();
  const companies = Array.from(
    new Set(
      allPublished
        .map((j: { companyName?: string }) => j.companyName || 'TalentBridge Partner')
        .filter(Boolean)
    )
  );

  const salaryBrackets = [
    { label: 'All Packages', value: '' },
    { label: '₹3 - 6 LPA', value: '3' },
    { label: '₹6 - 12 LPA', value: '6' },
    { label: '₹12 - 20 LPA', value: '12' },
    { label: '₹20+ LPA', value: '20' },
  ];

  const stages = ['New', 'Under Review', 'Shortlisted', 'Selected'];
  const initials = candidate.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT COLUMN (3 cols): Naukri Profile Summary Card */}
      <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-20">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs text-center">
          <div className="h-16 w-16 rounded-full bg-blue-50 border-2 border-blue-600 text-blue-700 font-extrabold text-xl flex items-center justify-center mx-auto">
            {initials}
          </div>
          <h2 className="mt-3 text-base font-bold text-slate-900">{candidate.fullName}</h2>
          <p className="text-xs text-slate-500 truncate">{candidate.email}</p>

          {/* Profile Completeness Bar */}
          <div className="mt-4 text-left">
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <span className="text-slate-600">Profile Strength</span>
              <span className="text-emerald-600">85%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full w-[85%] bg-emerald-500 rounded-full" />
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-center">
            <Link
              href="/candidate/dashboard?tab=applications"
              className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 transition"
            >
              <p className="text-lg font-extrabold text-blue-600">{applications.length}</p>
              <p className="text-[11px] font-semibold text-slate-600">Applied</p>
            </Link>
            <Link
              href="/candidate/dashboard?tab=jobs"
              className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 transition"
            >
              <p className="text-lg font-extrabold text-slate-800">{jobs.length}</p>
              <p className="text-[11px] font-semibold text-slate-600">Matching Jobs</p>
            </Link>
          </div>
        </div>

        {/* Navigation Menu Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs space-y-1 text-sm font-semibold">
          <Link
            href="/candidate/dashboard?tab=jobs"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl transition ${
              activeTab === 'jobs'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>Recommended Jobs</span>
            <span className="text-xs font-bold">{jobs.length}</span>
          </Link>
          <Link
            href="/candidate/dashboard?tab=applications"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl transition ${
              activeTab === 'applications'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>My Application Pipeline</span>
            <span className="text-xs font-bold">{applications.length}</span>
          </Link>
          <Link
            href="/track"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 transition"
          >
            <span>Track TB-2026 ID</span>
            <span className="text-xs text-emerald-600">Live →</span>
          </Link>
        </div>
      </aside>

      {/* CENTER COLUMN (6 cols): Naukri Job Feed / Live Pipeline */}
      <div className="lg:col-span-6 space-y-4">
        {/* Top Tab Switcher Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 px-5 pt-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-lg font-bold text-slate-900">
              {activeTab === 'jobs' ? 'Jobs Recommended For You' : 'My Live Hiring Pipeline'}
            </h1>
            {(params.company || params.salary || params.q) && (
              <Link
                href="/candidate/dashboard?tab=jobs"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Reset Filters
              </Link>
            )}
          </div>

          <div className="flex gap-6 border-b border-slate-100 text-sm font-semibold">
            <Link
              href="/candidate/dashboard?tab=jobs"
              className={`pb-3 border-b-2 transition ${
                activeTab === 'jobs'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Recommended Jobs ({jobs.length})
            </Link>
            <Link
              href="/candidate/dashboard?tab=applications"
              className={`pb-3 border-b-2 transition ${
                activeTab === 'applications'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Application Status ({applications.length})
            </Link>
          </div>
        </div>

        {/* TAB 1: RECOMMENDED JOBS FEED */}
        {activeTab === 'jobs' && (
          <>
            {jobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <p className="font-bold text-slate-800">No jobs match your selected filters</p>
                <p className="text-xs text-slate-500 mt-1">
                  Try clearing your company or salary filter on the right panel.
                </p>
                <Link
                  href="/candidate/dashboard?tab=jobs"
                  className="inline-block mt-4 px-5 py-2 rounded-full bg-blue-600 text-white text-xs font-semibold"
                >
                  Show All Jobs
                </Link>
              </div>
            ) : (
              jobs.map((job) => {
                const alreadyApplied = appliedTitles.has(job.title);
                return (
                  <div
                    key={job._id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md hover:border-blue-300 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                        <div className="flex flex-wrap items-center gap-2 mt-0.5">
                          <span className="text-xs font-semibold text-slate-700">
                            {job.companyName || 'TalentBridge Partner'}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            ✓ Direct HR
                          </span>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                        {job.department}
                      </span>
                    </div>

                    {/* Experience | Salary (Payment) | Location Row */}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>
                        <strong className="text-slate-700">Exp:</strong> {job.experienceRange}
                      </span>
                      <span>|</span>
                      <span>
                        <strong className="text-slate-700">Package:</strong>{' '}
                        <span className="text-emerald-700 font-semibold">
                          {job.salaryRange || '₹6 - 12 LPA'}
                        </span>
                      </span>
                      <span>|</span>
                      <span>
                        <strong className="text-slate-700">Loc:</strong> {job.location}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs text-slate-500 line-clamp-2">{job.description}</p>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">
                        Instant TB-2026 Reference ID on apply
                      </span>
                      {alreadyApplied ? (
                        <Link
                          href="/candidate/dashboard?tab=applications"
                          className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold"
                        >
                          ✓ Applied • Track Stage
                        </Link>
                      ) : (
                        <Link
                          href={`/careers/apply/${job.slug}`}
                          className="px-5 py-2 rounded-full bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
                        >
                          Apply Now
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {/* TAB 2: CANDIDATE'S 4-STAGE APPLICATION PIPELINE */}
        {activeTab === 'applications' && (
          <>
            {applications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <p className="font-bold text-slate-800">You haven&apos;t applied to any roles yet</p>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Switch to Recommended Jobs to submit your resume directly to HR.
                </p>
                <Link
                  href="/candidate/dashboard?tab=jobs"
                  className="inline-block px-5 py-2 rounded-full bg-blue-600 text-white text-xs font-semibold"
                >
                  Browse Recommended Jobs
                </Link>
              </div>
            ) : (
              applications.map((app) => {
                const currentIdx = stages.indexOf(app.status);
                return (
                  <div
                    key={app._id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {app.referenceId}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-1">
                          {app.positionApplied}
                        </h3>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          app.status === 'Rejected'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>

                    {app.status === 'Rejected' ? (
                      <p className="mt-3 text-xs text-red-600">
                        The hiring team has closed consideration for this position.
                      </p>
                    ) : (
                      <div className="mt-4 grid grid-cols-4 gap-2">
                        {stages.map((stage, i) => (
                          <div key={stage}>
                            <div
                              className={`h-1.5 rounded-full ${
                                i <= currentIdx ? 'bg-emerald-500' : 'bg-slate-200'
                              }`}
                            />
                            <p
                              className={`text-[11px] mt-1 font-semibold ${
                                i <= currentIdx ? 'text-slate-800' : 'text-slate-400'
                              }`}
                            >
                              {stage}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </>
        )}
      </div>

      {/* RIGHT COLUMN (3 cols): Naukri Company & Salary / Payment Filter Sidebar */}
      <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-20">
        <form
          action="/candidate/dashboard"
          method="GET"
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-5"
        >
          <input type="hidden" name="tab" value="jobs" />

          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">Filter Opportunities</h2>
            <Link
              href="/candidate/dashboard?tab=jobs"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Clear
            </Link>
          </div>

          {/* Keyword Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Role / Skills</label>
            <input
              type="text"
              name="q"
              defaultValue={params.q || ''}
              placeholder="e.g. Next.js, Analyst"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Company Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Company</label>
            <input
              type="text"
              name="company"
              defaultValue={params.company || ''}
              placeholder="Search company name"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
            />
            {companies.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {companies.slice(0, 5).map((comp) => (
                  <Link
                    key={comp}
                    href={`/candidate/dashboard?tab=jobs&company=${encodeURIComponent(comp)}`}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                      params.company === comp
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-400'
                    }`}
                  >
                    {comp}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Salary / Payment Package Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Salary / Payment Package
            </label>
            <select
              name="salary"
              defaultValue={params.salary || ''}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white focus:border-blue-600 focus:outline-none"
            >
              {salaryBrackets.map((b) => (
                <option key={b.label} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
          >
            Apply Filters
          </button>
        </form>

        {/* TalentBridge Transparency Callout */}
        <div className="bg-blue-950 text-white rounded-2xl p-5 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            TalentBridge Advantage
          </span>
          <h3 className="text-sm font-bold mt-1">Zero Resume Black Hole</h3>
          <p className="text-xs text-blue-100 mt-1.5 leading-relaxed">
            Every role here connects directly to verified company HR with live status updates—no third-party agency forwarding.
          </p>
        </div>
      </aside>
    </div>
  );
}

export default function CandidateDashboardPage({
  searchParams,
}: {
  searchParams: Promise<DashboardSearchParams>;
}) {
  return (
    <main className="min-h-screen bg-[#f8f9fa] text-slate-900">
      {/* Naukri-style Logged-in Top Navbar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center">
                TB
              </span>
              <span className="text-xl font-extrabold text-blue-950">TalentBridge</span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
              <Link href="/candidate/dashboard?tab=jobs" className="text-blue-600">
                Jobs
              </Link>
              <Link href="/candidate/dashboard?tab=applications" className="hover:text-blue-600">
                My Pipeline
              </Link>
              <Link href="/track" className="hover:text-blue-600">
                Track Reference ID
              </Link>
            </nav>
          </div>

          {/* Inline Quick Search Bar in Navbar */}
          <form
            action="/candidate/dashboard"
            method="GET"
            className="hidden sm:flex items-center bg-slate-100 rounded-full px-3.5 py-1.5 border border-slate-200 w-64 lg:w-80"
          >
            <input type="hidden" name="tab" value="jobs" />
            <input
              type="text"
              name="q"
              placeholder="Search jobs, skills, roles..."
              className="bg-transparent text-xs text-slate-800 placeholder-slate-400 flex-1 focus:outline-none"
            />
            <button type="submit" className="text-xs font-bold text-blue-600 pl-2">
              Search
            </button>
          </form>

          <form action="/api/candidate/logout" method="POST">
            <button
              type="submit"
              className="px-4 py-2 rounded-full border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
            >
              Logout
            </button>
          </form>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-7">
        <Suspense fallback={<div className="text-slate-500">Loading workspace...</div>}>
          <NaukriCandidateWorkspace searchParamsPromise={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}