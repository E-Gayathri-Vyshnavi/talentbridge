'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const JD_TEMPLATE = `About the Role:
Briefly describe the team, product, and impact of this role.

Key Responsibilities:
• Responsibility 1
• Responsibility 2
• Responsibility 3

Required Skills & Qualifications:
• Skill / tool / framework 1
• Years of relevant experience
• Degree or equivalent practical experience

What We Offer:
• Work mode (Remote / Hybrid / On-site)
• Benefits, health insurance, bonuses, etc.`;

export default function PostJobForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [department, setDepartment] = useState('Software & IT');
  const [location, setLocation] = useState('');
  const [experienceRange, setExperienceRange] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [description, setDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          companyName,
          department,
          location,
          experienceRange,
          salaryRange,
          description,
          status: 'Published',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to publish job.');
      } else {
        setSuccess(`Published "${data.job.title}" successfully!`);
        setTitle('');
        setCompanyName('');
        setLocation('');
        setExperienceRange('');
        setSalaryRange('');
        setDescription('');
        router.refresh();
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4"
    >
      <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
        Post New Direct-to-HR Job
      </h2>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-medium">
          ✓ {success}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Job Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Full Stack Developer"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Company Name *
          </label>
          <input
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g. TechNova India"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Department *
          </label>
          <input
            type="text"
            required
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g. Software & IT"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Location *
          </label>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Hyderabad / Hybrid"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Experience *
          </label>
          <input
            type="text"
            required
            value={experienceRange}
            onChange={(e) => setExperienceRange(e.target.value)}
            placeholder="e.g. 2 - 5 Years"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Salary / Package
          </label>
          <input
            type="text"
            value={salaryRange}
            onChange={(e) => setSalaryRange(e.target.value)}
            placeholder="e.g. ₹10 - 16 LPA"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-semibold text-slate-700">
            Full Job Description *
          </label>
          <button
            type="button"
            onClick={() => setDescription(JD_TEMPLATE)}
            className="text-[11px] font-bold text-blue-600 hover:underline"
          >
            + Insert JD Template
          </button>
        </div>
        <textarea
          required
          rows={10}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Write the full role overview, responsibilities, required skills, and benefits..."
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 leading-relaxed"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-full bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-50 transition"
      >
        {loading ? 'Publishing...' : 'Publish Job Opening'}
      </button>
    </form>
  );
}