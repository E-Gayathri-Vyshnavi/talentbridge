import CandidatesTable from '@/components/CandidatesTable';

export default function ShortlistedPage() {
  return (
    <CandidatesTable
      filterStatus="shortlisted"
      title="Shortlisted Candidates"
    />
  );
}