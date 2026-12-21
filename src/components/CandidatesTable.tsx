'use client';

import { useEffect, useState } from 'react';

type Application = {
  _id: string;
  fullName?: string;
  name?: string;
  email: string;
  jobTitle?: string;
  jobSlug?: string;
  resumeUrl?: string;
  status?: string;
  createdAt?: string;
};

export default function CandidatesTable({
  filterStatus = 'all',
  title,
}: {
  filterStatus?: 'all' | 'shortlisted' | 'rejected' | 'hired';
  title: string;
}) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function fetchApplications() {
    setLoading(true);
    setError(null);
    try {
      const url =
        filterStatus === 'all'
          ? '/api/admin/applications'
          : `/api/admin/applications?status=${filterStatus}`;
      const res = await fetch(url);
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};

      if (!res.ok) {
        setError(data.error || `Failed to load candidates (${res.status})`);
        setApplications([]);
        return;
      }

      setApplications(Array.isArray(data.applications) ? data.applications : []);
    } catch (err) {
      console.error(err);
      setError('Could not load candidates.');
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchApplications();
  }, [filterStatus]);

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};

      if (!res.ok) {
        setError(data.error || `Failed to update status (${res.status})`);
        return;
      }

      if (filterStatus !== 'all' && status.toLowerCase() !== filterStatus) {
        setApplications((prev) => prev.filter((a) => a._id !== id));
      } else {
        setApplications((prev) =>
          prev.map((a) => (a._id === id ? { ...a, status } : a))
        );
      }
    } catch (err) {
      console.error(err);
      setError('Failed to update candidate status.');
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <span className="text-sm text-slate-500">
          {applications.length} candidate(s)
        </span>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading candidates...</p>
      ) : applications.length === 0 ? (
        <p className="text-slate-500">No candidates found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-sm text-slate-600">
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Job</th>
                <th className="py-3 px-4">Resume</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => {
                const currentStatus = (app.status || 'applied').toLowerCase();
                return (
                  <tr
                    key={app._id}
                    className="border-b border-slate-100 text-sm hover:bg-slate-50"
                  >
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {app.fullName || app.name || 'Unnamed'}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{app.email}</td>
                    <td className="py-3 px-4 text-slate-700">
                      {app.jobTitle || app.jobSlug || '-'}
                    </td>
                    <td className="py-3 px-4">
                      {app.resumeUrl ? (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          View PDF
                        </a>
                      ) : (
                        <span className="text-slate-400">N/A</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium capitalize bg-slate-100 text-slate-700">
                        {currentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 flex gap-2">
                      <button
                        disabled={
                          updatingId === app._id ||
                          currentStatus === 'shortlisted'
                        }
                        onClick={() => updateStatus(app._id, 'shortlisted')}
                        className="px-3 py-1 rounded bg-green-600 text-white text-xs hover:bg-green-700 disabled:opacity-50"
                      >
                        Shortlist
                      </button>
                      <button
                        disabled={
                          updatingId === app._id || currentStatus === 'rejected'
                        }
                        onClick={() => updateStatus(app._id, 'rejected')}
                        className="px-3 py-1 rounded bg-red-600 text-white text-xs hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}