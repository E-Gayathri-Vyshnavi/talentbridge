'use client';

import { useState } from 'react';
import Link from 'next/link';

interface ApplyFormProps {
  jobId: string;
  jobSlug: string;
  jobTitle: string;
  defaultName?: string;
  defaultEmail?: string;
}

export default function ApplyForm({
  jobId,
  jobSlug,
  jobTitle,
  defaultName = '',
  defaultEmail = '',
}: ApplyFormProps) {
  const [fullName, setFullName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [mobileNumber, setMobileNumber] = useState('');
  const [totalExperience, setTotalExperience] = useState('');
  const [currentPreviousEmployer, setCurrentPreviousEmployer] = useState('');
  const [currentLocation, setCurrentLocation] = useState('');
  const [educationalQualifications, setEducationalQualifications] = useState('');
  const [noticePeriod, setNoticePeriod] = useState('Immediate / Negotiable');
  const [resume, setResume] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [referenceId, setReferenceId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!resume) {
      setError('Please upload your resume (PDF, DOC, or DOCX).');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('jobId', jobId);
      formData.append('jobSlug', jobSlug);
      formData.append('positionApplied', jobTitle);
      formData.append('fullName', fullName);
      formData.append('email', email);
      formData.append('mobileNumber', mobileNumber);
      formData.append('totalExperience', totalExperience);
      formData.append('relevantExperience', totalExperience);
      formData.append('currentPreviousEmployer', currentPreviousEmployer);
      formData.append('currentLocation', currentLocation || 'India');
      formData.append(
        'educationalQualifications',
        educationalQualifications || 'Not specified'
      );
      formData.append('noticePeriod', noticePeriod);
      formData.append('resume', resume);

      const res = await fetch('/api/applications', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to submit application.');
      } else {
        setReferenceId(data.referenceId);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (referenceId) {
    return (
      <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-6 text-white space-y-3">
        <p className="text-emerald-400 font-bold text-sm">
          ✓ Application Submitted Successfully!
        </p>
        <p className="text-xs text-slate-300">
          Your application for <strong>{jobTitle}</strong> has been sent directly to HR.
        </p>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Tracking Reference ID
          </p>
          <p className="font-mono text-lg font-extrabold text-emerald-400 mt-1">
            {referenceId}
          </p>
        </div>
        <Link
          href="/candidate/dashboard"
          className="inline-block mt-2 px-5 py-2.5 rounded-full bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
        >
          View in Candidate Dashboard →
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-950 text-white border border-slate-800 rounded-2xl p-6 space-y-4"
    >
      <h2 className="text-lg font-bold border-b border-slate-800 pb-3">
        Submit Direct Application
      </h2>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="+919951791266"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Total Experience
          </label>
          <input
            type="text"
            value={totalExperience}
            onChange={(e) => setTotalExperience(e.target.value)}
            placeholder="e.g. 0 (Fresher) or 3"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Current Location
          </label>
          <input
            type="text"
            value={currentLocation}
            onChange={(e) => setCurrentLocation(e.target.value)}
            placeholder="e.g. Hyderabad, India"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Notice Period
          </label>
          <input
            type="text"
            value={noticePeriod}
            onChange={(e) => setNoticePeriod(e.target.value)}
            placeholder="e.g. Immediate / 30 Days"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Highest Qualification
          </label>
          <input
            type="text"
            value={educationalQualifications}
            onChange={(e) => setEducationalQualifications(e.target.value)}
            placeholder="e.g. B.Tech Computer Science"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Current / Previous Company (Optional)
          </label>
          <input
            type="text"
            value={currentPreviousEmployer}
            onChange={(e) => setCurrentPreviousEmployer(e.target.value)}
            placeholder="e.g. None / TechNova"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-1">
          Upload Resume (PDF, DOC, DOCX) *
        </label>
        <input
          type="file"
          required
          accept=".pdf,.doc,.docx"
          onChange={(e) => setResume(e.target.files?.[0] || null)}
          className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-slate-300 file:mr-3 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-slate-800 file:text-white hover:file:bg-slate-700"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-full bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-50 transition"
      >
        {loading ? 'Submitting Application...' : 'Submit Direct Application'}
      </button>
    </form>
  );
}