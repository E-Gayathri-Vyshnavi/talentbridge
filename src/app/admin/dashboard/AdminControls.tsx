'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function PublishJobForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    companyName: '',
    department: 'Engineering',
    location: 'Hyderabad / Hybrid',
    experienceRange: '2 - 5 Years',
    salaryRange: '₹8 - 14 LPA',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    try {
      const res = await fetch('/api/admin/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || 'Failed to publish job.');
      } else {
        setMsg('✓ Job published live to Homepage, Careers, and Candidate Dashboards!');
        setForm({ ...form, title: '', description: '' });
        router.refresh();
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4"
    >
      <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
        Post New Direct-to-HR Job
      </h2>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {msg}
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Job Title *</label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. Full Stack Next.js Developer"
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
          <input
            type="text"
            required
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="e.g. TechNova India"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Salary / Package *</label>
          <input
            type="text"
            required
            value={form.salaryRange}
            onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
            placeholder="e.g. ₹10 - 16 LPA"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
          <input
            type="text"
            required
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Experience</label>
          <input
            type="text"
            required
            value={form.experienceRange}
            onChange={(e) => setForm({ ...form, experienceRange: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
          <input
            type="text"
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Role Description *</label>
        <textarea
          rows={3}
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Key skills, responsibilities, and team details..."
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-full bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-50 transition"
      >
        {loading ? 'Publishing...' : 'Publish Job Opening'}
      </button>
    </form>
  );
}

export function StatusSelector({
  applicationId,
  currentStatus,
}: {
  applicationId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [saving, setSaving] = useState(false);

  const handleChange = async (newStatus: string) => {
    setStatus(newStatus);
    setSaving(true);
    try {
      await fetch(`/api/admin/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <select
      value={status}
      disabled={saving}
      onChange={(e) => handleChange(e.target.value)}
      className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 focus:border-blue-600 focus:outline-none"
    >
      <option value="New">New</option>
      <option value="Under Review">Under Review</option>
      <option value="Shortlisted">Shortlisted</option>
      <option value="Selected">Selected</option>
      <option value="Rejected">Rejected</option>
    </select>
  );
}

export function CreateEmployerForm() {
  const [form, setForm] = useState({
    name: '',
    companyName: '',
    email: '',
    fixedPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState<{
    name: string;
    email: string;
    password: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setGenerated(null);

    try {
      const res = await fetch('/api/admin/employers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create employer account.');
      } else {
        setGenerated(data.credentials);
        setForm({ name: '', companyName: '', email: '', fixedPassword: '' });
      }
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 shadow-2xs space-y-4 mt-6"
    >
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold">Generate Employer Credentials</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Create a fixed email &amp; password for an employer to log in at /admin/login
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          {error}
        </div>
      )}

      {generated && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-1">
          <p className="font-bold text-emerald-400">✓ Account Created — Share these credentials:</p>
          <p>
            <span className="text-slate-400">Email:</span>{' '}
            <span className="font-mono font-bold text-white">{generated.email}</span>
          </p>
          <p>
            <span className="text-slate-400">Password:</span>{' '}
            <span className="font-mono font-bold text-white">{generated.password}</span>
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Recruiter Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Kiran Kumar"
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Company Name</label>
          <input
            type="text"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="e.g. TechNova"
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-300 mb-1">Employer Email *</label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="hr@technova.com"
          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-300 mb-1">
          Fixed Password (leave blank to auto-generate)
        </label>
        <input
          type="text"
          value={form.fixedPassword}
          onChange={(e) => setForm({ ...form, fixedPassword: e.target.value })}
          placeholder="e.g. TechNova@2026"
          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-full bg-emerald-500 text-slate-950 text-xs font-extrabold hover:bg-emerald-400 disabled:opacity-50 transition"
      >
        {loading ? 'Generating...' : 'Generate Employer Account'}
      </button>
    </form>
  );
}