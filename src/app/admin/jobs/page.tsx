'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Job = {
  _id: string;
  title: string;
  slug: string;
  location?: string;
  type?: string;
  department?: string;
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/jobs')
      .then((res) => res.json())
      .then((data) => setJobs(data.jobs || data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Jobs List</h1>
        <Link
          href="/admin/dashboard"
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          + Add Job
        </Link>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <p className="text-slate-500">No jobs posted yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-sm text-slate-600">
                <th className="py-3 px-4">Job Title</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Public Link</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr
                  key={job._id}
                  className="border-b border-slate-100 text-sm hover:bg-slate-50"
                >
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {job.title}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {job.department || '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {job.location || '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{job.type || '-'}</td>
                  <td className="py-3 px-4">
                    <Link
                      href={`/careers/apply/${job.slug}`}
                      className="text-blue-600 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}