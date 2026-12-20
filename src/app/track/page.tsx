import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Application } from '@/models';

async function TrackResult({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ ref?: string }>;
}) {
  await connection();
  const { ref } = await searchParamsPromise;

  if (!ref) {
    return (
      <p className="text-sm text-slate-500 text-center mt-6">
        Enter your <span className="font-mono font-semibold">TB-2026-XXXX</span> reference ID above to inspect real-time HR pipeline progress.
      </p>
    );
  }

  await connectDB();
  const app = await Application.findOne({ referenceId: ref.trim().toUpperCase() }).lean();

  if (!app) {
    return (
      <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 text-center">
        No application found with Reference ID <strong>{ref}</strong>.
      </div>
    );
  }

  const stages = ['New', 'Under Review', 'Shortlisted', 'Selected'];
  const currentIndex = stages.indexOf(app.status);

  return (
    <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-mono font-bold text-blue-600">{app.referenceId}</span>
          <h2 className="text-xl font-bold text-slate-900">{app.positionApplied}</h2>
          <p className="text-xs text-slate-500">Applicant: {app.fullName}</p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
          Current Stage: {app.status}
        </span>
      </div>

      {app.status === 'Rejected' ? (
        <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          Thank you for applying. The hiring team has closed consideration for this role.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-4 gap-2">
          {stages.map((stage, idx) => {
            const active = idx <= currentIndex;
            return (
              <div key={stage} className="text-center">
                <div
                  className={`h-2 rounded-full mb-2 ${
                    active ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
                <span
                  className={`text-xs font-semibold ${
                    active ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {stage}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function TrackApplicationPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#f8f9fa] text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-blue-600 text-white font-extrabold flex items-center justify-center">
              TB
            </span>
            <span className="text-lg font-extrabold text-blue-950">TalentBridge</span>
          </Link>
          <Link href="/careers" className="text-sm font-semibold text-blue-600 hover:underline">
            Browse Open Jobs →
          </Link>
        </div>
      </header>

      <section className="max-w-2xl mx-auto px-4 py-14">
        <div className="text-center mb-8">
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
            Zero Resume Black Hole Guarantee
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-3">Live Application Tracker</h1>
          <p className="text-sm text-slate-600 mt-1">
            See your exact stage directly from our internal HR database using your reference ID.
          </p>
        </div>

        <form
          action="/track"
          method="GET"
          className="bg-white rounded-full shadow-md border border-slate-200 p-2 flex items-center gap-2"
        >
          <input
            type="text"
            name="ref"
            required
            placeholder="Enter Reference ID (e.g. TB-2026-4821)"
            className="flex-1 px-5 py-2.5 text-sm font-mono focus:outline-none"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition"
          >
            Track Status
          </button>
        </form>

        <Suspense fallback={<p className="text-center text-slate-500 mt-6">Checking database...</p>}>
          <TrackResult searchParamsPromise={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}