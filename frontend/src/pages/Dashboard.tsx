import { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  Database,
  AlertTriangle,
  ClipboardCheck,
  RefreshCw,
  Activity,
} from 'lucide-react';

import api, { getErrorMessage } from '../lib/api';

interface DashboardSummary {
  status: string;
  consent: {
    granted: number;
    withdrawn: number;
    audit_events: number;
    audit_chain_valid: boolean;
  };
  erasure: {
    total_requests: number;
    by_status: Record<string, number>;
  };
  breach: {
    total_incidents: number;
    high_risk: number;
    open: number;
    investigating: number;
    resolved: number;
  };
}

function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get<DashboardSummary>('/api/dashboard/summary');
      setSummary(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.get<DashboardSummary>('/api/dashboard/summary')
      .then((response) => {
        if (active) setSummary(response.data);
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

  const cards = [
    {
      title: 'Consent Overview',
      description: 'Granted and withdrawn consent states',
      value: summary
        ? `${summary.consent.granted} granted · ${summary.consent.withdrawn} withdrawn`
        : '—',
      icon: ShieldCheck,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50',
    },
    {
      title: 'Erasure Requests',
      description: 'Tracked requests (deletion remains disabled)',
      value: summary ? `${summary.erasure.total_requests} requests` : '—',
      icon: Database,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Breach Incidents',
      description: 'Incidents from configured access logs',
      value: summary ? `${summary.breach.total_incidents} incidents` : '—',
      icon: AlertTriangle,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
    {
      title: 'Audit Verification',
      description: 'Consent audit hash-chain integrity',
      value: summary
        ? summary.consent.audit_chain_valid
          ? 'Verified'
          : 'Integrity check failed'
        : '—',
      icon: ClipboardCheck,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Privacy Dashboard</h1>
          <p className="mt-2 text-slate-500">
            Live status from the shared privacy governance API.
          </p>
        </div>
        <button
          onClick={() => void refresh()}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-white hover:bg-cyan-700 disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className={`${card.bg} rounded-lg p-3`}>
                  <Icon size={25} className={card.color} />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-800">{card.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">{card.description}</p>
                </div>
              </div>
              <div className="mt-6 border-t pt-4">
                <span className="text-sm font-medium text-slate-700">
                  {loading && !summary ? 'Loading…' : card.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Activity className="text-cyan-600" size={22} />
          <h2 className="text-lg font-semibold text-slate-800">System Activity</h2>
        </div>
        {summary ? (
          <p className="mt-3 text-sm text-slate-600">
            {summary.consent.audit_events} consent audit events ·{' '}
            {summary.breach.open} open incidents ·{' '}
            {summary.breach.investigating} investigating ·{' '}
            {summary.breach.resolved} resolved.
          </p>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            {loading ? 'Loading live activity…' : 'Activity data is unavailable.'}
          </p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
