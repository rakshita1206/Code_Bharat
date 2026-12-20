import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Users,
  ShieldAlert,
  FileText,
  Info,
  Search,
  Download,
  RefreshCw,
} from 'lucide-react';

import api, { getErrorMessage } from '../lib/api';

interface BreachIncident {
  incident_id: string;
  staff_id: string;
  activity: string;
  table: string;
  risk_level: 'HIGH' | 'MEDIUM' | 'LOW';
  affected_count: number;
  exposed_fields: string[];
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED';
  reason: string;
  records_accessed: number;
  exposure_scope: string;
}

interface IncidentReport {
  report_generated_at: string | null;
  total_incidents: number;
  incidents: BreachIncident[];
}

function Breach() {
  const [incidents, setIncidents] = useState<BreachIncident[]>([]);
  const [search, setSearch] = useState('');
  const [selectedIncident, setSelectedIncident] = useState<BreachIncident | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadIncidents = useCallback(async (scan = false) => {
    setLoading(true);
    setError('');
    try {
      if (scan) {
        await api.post('/api/breach/scan');
      }
      const response = await api.get<IncidentReport>('/api/breach/incidents');
      setIncidents(response.data.incidents);
      setSelectedIncident((previous) =>
        previous
          ? response.data.incidents.find(
              (incident) => incident.incident_id === previous.incident_id,
            ) ?? null
          : null,
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.get<IncidentReport>('/api/breach/incidents')
      .then((response) => {
        if (active) setIncidents(response.data.incidents);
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

  const filteredIncidents = useMemo(
    () =>
      incidents.filter((incident) =>
        `${incident.incident_id} ${incident.activity} ${incident.table}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [incidents, search],
  );

  const totalAffected = incidents.reduce(
    (total, incident) => total + incident.affected_count,
    0,
  );
  const highRisk = incidents.filter(
    (incident) => incident.risk_level === 'HIGH',
  ).length;

  const downloadReport = () => {
    if (!selectedIncident) return;
    const report = [
      'INCIDENT REPORT',
      `Incident ID: ${selectedIncident.incident_id}`,
      `Activity: ${selectedIncident.activity}`,
      `Table: ${selectedIncident.table}`,
      `Risk: ${selectedIncident.risk_level}`,
      `Affected users: ${selectedIncident.affected_count}`,
      `Exposed fields: ${selectedIncident.exposed_fields.join(', ')}`,
      `Status: ${selectedIncident.status}`,
      `Reason: ${selectedIncident.reason}`,
      'Scope: potential table-level exposure; individual rows are not verified.',
    ].join('\n');

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedIncident.incident_id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Breach Monitoring</h1>
          <p className="mt-2 text-slate-500">
            Incidents detected from the configured access log and shared dataset.
          </p>
        </div>
        <button
          onClick={() => void loadIncidents(true)}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-white hover:bg-cyan-700 disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          Scan logs
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <Info className="shrink-0 text-blue-600" size={20} />
        <p className="text-sm text-blue-800">
          Findings describe potential table-level exposure based on access logs.
          They do not prove which individual rows or fields were accessed.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <AlertTriangle className="text-red-500" size={28} />
          <p className="mt-3 text-slate-500">Incidents</p>
          <h2 className="mt-1 text-3xl font-bold text-slate-800">{incidents.length}</h2>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <Users className="text-blue-500" size={28} />
          <p className="mt-3 text-slate-500">Potentially Affected Users</p>
          <h2 className="mt-1 text-3xl font-bold text-slate-800">{totalAffected}</h2>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <ShieldAlert className="text-orange-500" size={28} />
          <p className="mt-3 text-slate-500">High Risk</p>
          <h2 className="mt-1 text-3xl font-bold text-slate-800">{highRisk}</h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold text-slate-800">Security Incident Records</h2>
          <div className="relative mt-5">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search incident ID, activity or table…"
              className="w-full rounded-lg border py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-sm text-slate-500">
              <tr>
                <th className="p-4">Incident ID</th>
                <th className="p-4">Activity</th>
                <th className="p-4">Risk</th>
                <th className="p-4">Potentially affected</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredIncidents.map((incident) => (
                <tr key={incident.incident_id} className="border-t">
                  <td className="p-4 font-mono text-xs">{incident.incident_id.slice(0, 12)}</td>
                  <td className="p-4">
                    <p className="font-medium text-slate-800">{incident.activity}</p>
                    <p className="mt-1 text-xs text-slate-500">{incident.table}</p>
                  </td>
                  <td className="p-4">
                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                      {incident.risk_level}
                    </span>
                  </td>
                  <td className="p-4">{incident.affected_count}</td>
                  <td className="p-4 text-sm text-slate-600">{incident.status}</td>
                  <td className="p-4">
                    <button
                      onClick={() => setSelectedIncident(incident)}
                      className="font-medium text-cyan-700 hover:underline"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {filteredIncidents.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    {loading ? 'Loading incidents…' : 'No incidents found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedIncident && (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-800">Incident details</h2>
            <button onClick={() => setSelectedIncident(null)} className="text-slate-500 hover:text-red-600">
              Close
            </button>
          </div>
          <h3 className="mt-5 text-xl font-semibold">{selectedIncident.activity}</h3>
          <p className="mt-2 break-all text-sm text-slate-500">
            Incident ID: {selectedIncident.incident_id}
          </p>
          <p className="mt-4 text-slate-600">{selectedIncident.reason}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Potentially affected users</p>
              <h3 className="mt-1 text-2xl font-bold">{selectedIncident.affected_count}</h3>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Potentially exposed fields</p>
              <p className="mt-2 font-medium">
                {selectedIncident.exposed_fields.join(', ') || 'Not available'}
              </p>
            </div>
          </div>
          <button
            onClick={downloadReport}
            className="mt-5 flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-3 text-white hover:bg-cyan-700"
          >
            <Download size={18} />
            Download report
          </button>
        </div>
      )}

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <FileText className="text-cyan-600" size={24} />
          <h2 className="text-lg font-semibold text-slate-800">Incident status actions</h2>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Status updates are unavailable until the repository provides its existing
          authentication dependency and authorized role. The API rejects updates
          rather than accepting an unauthenticated actor.
        </p>
      </div>
    </div>
  );
}

export default Breach;
