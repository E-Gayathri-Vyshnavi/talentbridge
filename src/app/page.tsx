import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Job } from '@/models';

interface FeaturedJob {
  _id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  experienceRange: string;
  description: string;
}

async function FeaturedJobsGrid() {
  await connection();
  await connectDB();
  const rawJobs = await Job.find({ status: 'Published' })
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();
  const jobs: FeaturedJob[] = JSON.parse(JSON.stringify(rawJobs));

  if (jobs.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <p className="text-slate-700 font-semibold">No active openings published yet.</p>
        <p className="text-sm text-slate-500 mt-1">
          Employers can log into the HR Portal to publish roles and receive direct applications.
        </p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
      {jobs.map((job) => (
        <div
          key={job._id}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs hover:shadow-md hover:border-blue-300 transition flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold">
                {job.department}
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                ✓ Direct HR Role
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{job.title}</h3>

            <div className="mt-3 space-y-1 text-sm text-slate-600">
              <p>
                <span className="font-medium text-slate-700">Exp:</span> {job.experienceRange}
              </p>
              <p>
                <span className="font-medium text-slate-700">Loc:</span> {job.location}
              </p>
            </div>

            <p className="text-xs text-slate-500 mt-3 line-clamp-2">{job.description}</p>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Live Status Tracked</span>
            <Link
              href={`/careers/apply/${job.slug}`}
              className="px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition"
            >
              Apply Now
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const categories = [
    { label: 'Remote', query: 'loc=Remote' },
    { label: 'Engineering', query: 'dept=Engineering' },
    { label: 'Software & IT', query: 'q=Developer' },
    { label: 'Data & Analytics', query: 'q=Data' },
    { label: 'Product & Design', query: 'q=Product' },
    { label: 'HR & Operations', query: 'dept=HR' },
  ];

  return (
    <main className="min-h-screen bg-[#f8f9fa] text-slate-900 flex flex-col">
      {/* Naukri-style Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-base shadow-xs">
                TB
              </span>
              <span className="text-xl font-extrabold tracking-tight text-blue-950">
                TalentBridge
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
              <Link href="/careers" className="hover:text-blue-600 transition">
                Jobs
              </Link>
              <Link href="/track" className="hover:text-blue-600 transition">
                Track Application ID
              </Link>
              <Link href="/candidate/dashboard" className="hover:text-blue-600 transition">
                My Pipeline
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/candidate/login"
              className="px-4 py-2 rounded-full border border-blue-600 text-blue-600 text-sm font-semibold hover:bg-blue-50 transition"
            >
              Login
            </Link>
            <Link
              href="/candidate/register"
              className="px-4 py-2 rounded-full bg-[#ff7555] text-white text-sm font-semibold hover:bg-[#f06242] transition shadow-xs"
            >
              Register
            </Link>
            <span className="hidden sm:inline-block h-6 w-px bg-slate-200 mx-1" />
            <Link
              href="/admin/login"
              className="hidden sm:inline-flex items-center text-sm font-semibold text-slate-700 hover:text-blue-600"
            >
              For Employers
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section & Unified Pill Search Bar */}
      <section className="bg-gradient-to-b from-blue-50/80 via-white to-[#f8f9fa] pt-14 pb-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Find your dream job now
          </h1>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            Direct-to-HR hiring with live stage tracking — zero agency spam, zero resume black holes
          </p>

          {/* 3-Part Search Form -> Submits directly to /careers */}
          <form
            action="/careers"
            method="GET"
            className="mt-8 bg-white rounded-2xl md:rounded-full shadow-lg shadow-slate-200/70 border border-slate-200 p-2 flex flex-col md:flex-row items-stretch md:items-center gap-2"
          >
            <div className="flex-1 flex items-center px-4 py-2">
              <input
                type="text"
                name="q"
                placeholder="Enter skills / designations / roles"
                className="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <span className="hidden md:block h-7 w-px bg-slate-200" />

            <div className="md:w-44 px-4 py-2">
              <select
                name="exp"
                defaultValue=""
                className="w-full text-sm text-slate-700 bg-transparent focus:outline-none"
              >
                <option value="">Select experience</option>
                <option value="Fresher">Fresher (0-1 Yr)</option>
                <option value="2">2 - 5 Years</option>
                <option value="5">5+ Years</option>
              </select>
            </div>

            <span className="hidden md:block h-7 w-px bg-slate-200" />

            <div className="md:w-48 px-4 py-2">
              <input
                type="text"
                name="loc"
                placeholder="Enter location"
                className="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-8 py-3 rounded-xl md:rounded-full bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition shrink-0"
            >
              Search
            </button>
          </form>

          {/* TalentBridge vs Aggregators Trust Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600">
            <span className="text-emerald-700">✓ 100% Direct-to-HR Roles</span>
            <span className="text-blue-700">✓ Instant TB-2026 Tracking ID</span>
            <span className="text-slate-700">✓ Audit-Logged Hiring Decisions</span>
          </div>

          {/* Quick Category Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                href={`/careers?${cat.query}`}
                className="px-4 py-2 rounded-full bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600 shadow-2xs transition"
              >
                {cat.label} →
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Opportunities Section */}
      <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 flex-1">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Latest Direct Openings
            </h2>
            <p className="text-sm text-slate-500">
              Apply directly with your resume and monitor every stage live
            </p>
          </div>
          <Link href="/careers" className="text-sm font-bold text-blue-600 hover:text-blue-700">
            View all jobs →
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid md:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-52 rounded-2xl bg-white border border-slate-200 animate-pulse"
                />
              ))}
            </div>
          }
        >
          <FeaturedJobsGrid />
        </Suspense>

        {/* Dual Portal Banner */}
        <div className="mt-14 grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-7 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#ff7555]">
                For Job Seekers
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                Track every step of your application
              </h3>
              <p className="text-sm text-slate-600 mt-2">
                Register free to apply in seconds or look up any TB-2026 reference ID without waiting in the dark.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/candidate/register"
                className="px-5 py-2.5 rounded-full bg-[#ff7555] text-white text-sm font-semibold hover:bg-[#f06242] transition"
              >
                Register Free
              </Link>
              <Link
                href="/track"
                className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition"
              >
                Track Application ID
              </Link>
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                For Employers &amp; HR Teams
              </span>
              <h3 className="text-xl font-bold mt-1">
                Manage your entire recruitment pipeline
              </h3>
              <p className="text-sm text-slate-300 mt-2">
                Publish openings, review candidate resumes, advance pipeline stages, and maintain audit logs.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/admin/login"
                className="inline-block px-5 py-2.5 rounded-full bg-emerald-500 text-slate-950 text-sm font-bold hover:bg-emerald-400 transition"
              >
                Recruiter / Admin Login →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        © 2026 TalentBridge Recruitment Portal. All rights reserved.
      </footer>
    </main>
  );
}