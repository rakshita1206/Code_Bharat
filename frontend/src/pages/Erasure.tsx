import { useState } from 'react';
import type { FormEvent } from 'react';
import { Search, Database, Clock, Info } from 'lucide-react';

import api, { getErrorMessage } from '../lib/api';

interface ErasureLocation {
  location: string;
  record_type: string;
  records_found: number;
  retention_decision: string;
  retention_reason: string;
}

interface ErasurePreview {
  generated_at: string;
  policy_status: string;
  execution_allowed: boolean;
  locations: ErasureLocation[];
  failures: Array<{ location: string; error: string }>;
}

interface ErasureRequest {
  request_id: string;
  user_id: string | null;
  status: string;
  preview?: ErasurePreview | null;
}

export default function Erasure() {
  const [userId, setUserId] = useState('user_402');
  const [reason, setReason] = useState('User erasure request');
  const [request, setRequest] = useState<ErasureRequest | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedId = userId.trim();
    if (!normalizedId) {
      setError('Enter a user ID.');
      return;
    }

    setLoading(true);
    setError('');
    setRequest(null);
    try {
      const created = await api.post<ErasureRequest>('/erasure/requests', {
        user_id: normalizedId,
        requested_by: 'frontend-client',
        reason,
      });
      setRequest(created.data);
      const preview = await api.post<{
        request_id: string;
        status: string;
        preview: ErasurePreview;
      }>(`/erasure/requests/${encodeURIComponent(created.data.request_id)}/preview`);
      setRequest({
        ...created.data,
        status: preview.data.status,
        preview: preview.data.preview,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Data Erasure Management</h1>
        <p className="mt-2 text-slate-500">
          Create a tracked request and inspect the non-mutating storage preview.
        </p>
      </div>

      <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <Info className="shrink-0 text-amber-600" size={20} />
        <p className="text-sm text-amber-800">
          This workflow is preview-only. No customer data is deleted; retention
          policy approval and a reviewed executor are not configured.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">Create request and preview</h2>
        <label className="block text-sm font-medium text-slate-700">
          User ID
          <input
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-3"
            placeholder="Enter user ID"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Reason
          <input
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-3"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-6 py-3 text-white hover:bg-cyan-700 disabled:opacity-60"
        >
          <Search size={18} />
          {loading ? 'Creating preview…' : 'Create request and preview'}
        </button>
      </form>

      {request && (
        <>
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">Request status</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-slate-500">Request ID</dt>
                <dd className="mt-1 break-all font-mono text-sm">{request.request_id}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">User</dt>
                <dd className="mt-1 font-medium">{request.user_id}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Status</dt>
                <dd className="mt-1 font-medium">{request.status}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <Database className="text-cyan-600" size={24} />
              <div>
                <h2 className="text-lg font-semibold text-slate-800">Storage preview</h2>
                <p className="text-sm text-slate-500">
                  Policy: {request.preview?.policy_status ?? 'Unavailable'} · Execution allowed:{' '}
                  {request.preview?.execution_allowed ? 'yes' : 'no'}
                </p>
              </div>
            </div>
            {request.preview?.locations.length ? (
              <div className="mt-5 space-y-3">
                {request.preview.locations.map((location) => (
                  <div
                    key={`${location.location}-${location.record_type}`}
                    className="flex flex-col justify-between gap-2 rounded-lg border p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{location.location}</p>
                      <p className="text-sm text-slate-500">
                        {location.records_found} records · {location.record_type}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-700">
                      {location.retention_decision}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm text-slate-500">No matching storage locations were found.</p>
            )}
            {request.preview?.failures.map((failure) => (
              <p key={failure.location} className="mt-3 text-sm text-red-700">
                {failure.location}: {failure.error}
              </p>
            ))}
          </div>
        </>
      )}

      <div className="flex items-center gap-3 rounded-xl border bg-white p-6 shadow-sm">
        <Clock className="text-orange-500" size={24} />
        <p className="text-sm text-slate-600">
          Retention decisions are shown for review; the API will not claim successful
          erasure without approved policy and verification evidence.
        </p>
      </div>
    </div>
  );
}
