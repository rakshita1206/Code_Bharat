import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ShieldCheck, ShieldX, Info, RefreshCw } from 'lucide-react';

import api, { getErrorMessage } from '../lib/api';

interface ConsentPurposeState {
  purpose: string;
  fields: string[];
  status: 'GRANTED' | 'WITHDRAWN' | 'NEVER_ASKED';
  updated_at: string | null;
  actor: string | null;
}

interface ConsentOverview {
  user_id: string;
  purposes: ConsentPurposeState[];
}

const purposeLabels: Record<string, string> = {
  marketing_sms: 'SMS marketing',
  order_service: 'Order service',
  support_response: 'Support response',
  analytics: 'Analytics',
};

function Consent() {
  const [userId, setUserId] = useState('user_402');
  const [overview, setOverview] = useState<ConsentOverview | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyPurpose, setBusyPurpose] = useState('');

  const loadOverview = useCallback(async (id: string) => {
    const normalizedId = id.trim();
    if (!normalizedId) {
      setError('Enter a user ID.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await api.get<ConsentOverview>(
        `/api/consent/${encodeURIComponent(normalizedId)}`,
      );
      setOverview(response.data);
      setUserId(normalizedId);
    } catch (requestError) {
      setOverview(null);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.get<ConsentOverview>('/api/consent/user_402')
      .then((response) => {
        if (active) setOverview(response.data);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadOverview(userId);
  };

  const toggleConsent = async (item: ConsentPurposeState) => {
    if (item.purpose !== 'marketing_sms' || !overview) return;

    setBusyPurpose(item.purpose);
    setError('');
    try {
      if (item.status === 'GRANTED') {
        await api.post('/api/consent/withdraw', {
          user_id: overview.user_id,
          purpose: item.purpose,
        });
      } else {
        await api.post('/api/consent/grant', {
          user_id: overview.user_id,
          purpose: item.purpose,
          fields: ['phone'],
        });
      }
      await loadOverview(overview.user_id);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyPurpose('');
    }
  };

  const grantedCount = overview?.purposes.filter(
    (item) => item.status === 'GRANTED',
  ).length ?? 0;
  const withdrawnCount = overview?.purposes.filter(
    (item) => item.status === 'WITHDRAWN',
  ).length ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Consent Management</h1>
        <p className="mt-2 text-slate-500">
          Review and update purpose-specific consent stored by the backend.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <Info className="mt-1 shrink-0 text-blue-600" size={20} />
        <p className="text-sm text-blue-800">
          Only SMS marketing currently has an approved field mapping (phone).
          Other purposes are read-only until their mappings are approved.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSearch} className="flex flex-col gap-3 rounded-xl border bg-white p-5 shadow-sm sm:flex-row sm:items-end">
        <label className="flex-1 text-sm font-medium text-slate-700">
          User ID
          <input
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-3"
            placeholder="Enter user ID"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-5 py-3 text-white hover:bg-cyan-700 disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          Load consent
        </button>
      </form>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Configured Purposes</p>
          <h2 className="mt-2 text-3xl font-bold">{overview?.purposes.length ?? '—'}</h2>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Granted</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">{overview ? grantedCount : '—'}</h2>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Withdrawn</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">{overview ? withdrawnCount : '—'}</h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold text-slate-800">
            {overview ? `Consent for ${overview.user_id}` : 'Purpose-wise permissions'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-sm text-slate-500">
              <tr>
                <th className="p-4">Purpose</th>
                <th className="p-4">Covered fields</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {overview?.purposes.map((item) => {
                const canUpdate = item.purpose === 'marketing_sms';
                const granted = item.status === 'GRANTED';
                return (
                  <tr key={item.purpose} className="border-t">
                    <td className="p-4 font-medium text-slate-800">
                      {purposeLabels[item.purpose] ?? item.purpose}
                    </td>
                    <td className="p-4 text-slate-600">
                      {item.fields.length ? item.fields.join(', ') : 'Not configured'}
                    </td>
                    <td className="p-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                        granted
                          ? 'bg-green-100 text-green-700'
                          : item.status === 'WITHDRAWN'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}>
                        {item.status.replaceAll('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4">
                      {canUpdate ? (
                        <button
                          onClick={() => void toggleConsent(item)}
                          disabled={busyPurpose === item.purpose}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium disabled:opacity-60 ${
                            granted
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-green-50 text-green-600 hover:bg-green-100'
                          }`}
                        >
                          {granted ? <ShieldX size={16} /> : <ShieldCheck size={16} />}
                          {granted ? 'Withdraw' : 'Grant'}
                        </button>
                      ) : (
                        <span className="text-sm text-slate-400">Mapping pending</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!overview && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    {loading ? 'Loading consent…' : 'Load a user to view consent.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Consent;
