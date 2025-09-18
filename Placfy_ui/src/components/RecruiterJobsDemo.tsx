import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/http';
import { Button } from './ui/button';

type Props = { token: string };

export function RecruiterJobsDemo({ token }: Props) {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<any>('/api/v1/recruiter/jobs', {}, token);
      setJobs(Array.isArray(data) ? data : data?.jobs || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recruiter Jobs</h2>
        <Button onClick={load} disabled={loading}>{loading ? 'Loading...' : 'Refresh'}</Button>
      </div>
      <ul className="mt-4 space-y-2">
        {jobs.map((j) => (
          <li key={j._id || j.id} className="p-3 rounded border bg-white">
            <div className="font-medium">{j.title || j.jobTitle || 'Untitled job'}</div>
            <div className="text-sm text-gray-600">{j.company || j.organization || ''}</div>
          </li>
        ))}
        {!loading && jobs.length === 0 && <div className="text-sm text-gray-500">No jobs yet.</div>}
      </ul>
    </div>
  );
}


