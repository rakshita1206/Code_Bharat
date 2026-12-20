import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Search,
  Download,
  ShieldCheck,
  FileText,
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

import api, { getErrorMessage } from '../lib/api';

interface AuditEvent {
  event_id: string;
  user_id: string;
  purpose: string;
  action: string;
  fields: string[];
  previous_status: string;
  new_status: string;
  occurred_at: string;
  actor: string;
  event_hash: string;
}

function AuditLogs() {
  const [userId, setUserId] = useState('user_402');
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [chainValid, setChainValid] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAudit = useCallback(async (id: string) => {
    const normalizedId = id.trim();
    if (!normalizedId) {
      setError('Enter a user ID.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [history, verification] = await Promise.all([
        api.get<{ events: AuditEvent[] }>(
          `/api/consent/audit/${encodeURIComponent(normalizedId)}`,
        ),
        api.get<{ valid: boolean }>('/api/consent/audit/verify'),
      ]);
      setEvents(history.data.events);
      setChainValid(verification.data.valid);
      setUserId(normalizedId);
    } catch (requestError) {
      setEvents([]);
      setChainValid(null);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get<{ events: AuditEvent[] }>('/api/consent/audit/user_402'),
      api.get<{ valid: boolean }>('/api/consent/audit/verify'),
    ])
      .then(([history, verification]) => {
        if (active) {
          setEvents(history.data.events);
          setChainValid(verification.data.valid);
        }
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

  const filteredEvents = useMemo(
    () =>
      events.filter((event) => {
        const matchesSearch = [
          event.event_id,
          event.action,
          event.user_id,
          event.purpose,
        ].some((value) => value.toLowerCase().includes(search.toLowerCase()));
        return matchesSearch && (filter === 'All' || event.action === filter);
      }),
    [events, filter, search],
  );

  const exportCSV = () => {
    const headers = ['Event ID', 'Action', 'User', 'Purpose', 'Status', 'Timestamp', 'Hash'];
    const rows = filteredEvents.map((event) => [
      event.event_id,
      event.action,
      event.user_id,
      event.purpose,
      event.new_status,
      event.occurred_at,
      event.event_hash,
    ]);
    const content = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'consent-audit.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadAudit(userId);
  };

  const grantedCount = events.filter((event) => event.action === 'GRANTED').length;
  const withdrawnCount = events.filter((event) => event.action === 'WITHDRAWN').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Audit Logs</h1>
          <p className="mt-2 text-slate-500">
            Consent audit events and hash-chain verification from the backend.
          </p>
        </div>
        <button
          onClick={exportCSV}
          disabled={filteredEvents.length === 0}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSearch} className="flex flex-col gap-3 rounded-xl border bg-white p-5 shadow-sm sm:flex-row">
        <label className="flex-1 text-sm font-medium text-slate-700">
          User ID
          <input
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            className="mt-2 block w-full rounded-lg border px-4 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="mt-auto flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-5 py-3 text-white hover:bg-cyan-700 disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          Load audit events
        </button>
      </form>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex justify-between">
            <p className="text-slate-500">Audit Events</p>
            <FileText className="text-blue-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold">{events.length}</h2>
        </div>
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex justify-between">
            <p className="text-slate-500">Grants</p>
            <CheckCircle className="text-green-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold">{grantedCount}</h2>
        </div>
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex justify-between">
            <p className="text-slate-500">Withdrawals</p>
            <AlertCircle className="text-orange-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold">{withdrawnCount}</h2>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search events…"
              className="w-full rounded-lg border py-2 pl-10 pr-4"
            />
          </div>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border px-4 py-2"
          >
            <option value="All">All actions</option>
            <option value="GRANTED">Granted</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-sm text-slate-500">
                <th className="py-4 pr-4">Event ID</th>
                <th className="py-4 pr-4">Action</th>
                <th className="py-4 pr-4">User</th>
                <th className="py-4 pr-4">Purpose</th>
                <th className="py-4 pr-4">Status</th>
                <th className="py-4 pr-4">Timestamp</th>
                <th className="py-4">Hash</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((event) => (
                <tr key={event.event_id} className="border-b border-slate-100 text-sm">
                  <td className="py-4 pr-4 font-mono text-xs">{event.event_id.slice(0, 12)}</td>
                  <td className="py-4 pr-4">{event.action}</td>
                  <td className="py-4 pr-4">{event.user_id}</td>
                  <td className="py-4 pr-4">{event.purpose}</td>
                  <td className="py-4 pr-4">{event.new_status}</td>
                  <td className="whitespace-nowrap py-4 pr-4">
                    {new Date(event.occurred_at).toLocaleString()}
                  </td>
                  <td className="py-4 font-mono text-xs">{event.event_hash.slice(0, 12)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredEvents.length === 0 && (
            <p className="py-8 text-center text-slate-500">
              {loading ? 'Loading audit events…' : 'No audit events found for this user.'}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <ShieldCheck className="text-green-600" size={24} />
          <h2 className="text-xl font-semibold text-slate-800">Audit Integrity Verification</h2>
        </div>
        <div className={`flex items-start gap-3 rounded-lg p-4 ${
          chainValid === false ? 'bg-red-50' : 'bg-blue-50'
        }`}>
          <AlertCircle className={chainValid === false ? 'mt-1 text-red-600' : 'mt-1 text-blue-600'} size={20} />
          <div>
            <p className="font-medium">
              {chainValid === null
                ? 'Verification unavailable'
                : chainValid
                  ? 'Hash chain verified'
                  : 'Hash-chain integrity check failed'}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {chainValid === true
                ? 'The stored consent audit chain passed verification.'
                : 'Verification runs against the persisted consent audit records.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuditLogs;
