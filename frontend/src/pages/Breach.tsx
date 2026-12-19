
import { useState } from 'react';
import {
  AlertTriangle,
  Users,
  ShieldAlert,
  FileText,
  Info,
  Search,
  Download
} from 'lucide-react';

interface BreachIncident {
  id: string;
  title: string;
  type: string;
  severity: 'High' | 'Medium' | 'Low';
  affectedUsers: number;
  exposedFields: string[];
  status: string;
  description: string;
}

const sampleIncidents: BreachIncident[] = [
  {
    id: 'INC-001',
    title: 'Unauthorized Bulk Data Access',
    type: 'Bulk Access',
    severity: 'High',
    affectedUsers: 120,
    exposedFields: ['Email Address', 'Phone Number'],
    status: 'Under Investigation',
    description:
      'Unusual bulk access activity detected in the sample application.'
  },
  {
    id: 'INC-002',
    title: 'Suspicious Data Export',
    type: 'Data Export',
    severity: 'Medium',
    affectedUsers: 45,
    exposedFields: ['Profile Information'],
    status: 'Review Required',
    description:
      'A sample data export event requires security review.'
  },
  {
    id: 'INC-003',
    title: 'Repeated Access Attempts',
    type: 'Access Anomaly',
    severity: 'Low',
    affectedUsers: 12,
    exposedFields: ['Account Information'],
    status: 'Monitoring',
    description:
      'Repeated access attempts detected in demonstration data.'
  }
];

function Breach() {
  const [incidents] = useState(sampleIncidents);
  const [search, setSearch] = useState('');
  const [selectedIncident, setSelectedIncident] =
    useState<BreachIncident | null>(null);

  const filteredIncidents = incidents.filter((incident) =>
    `${incident.id} ${incident.title} ${incident.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalAffected = incidents.reduce(
    (total, incident) => total + incident.affectedUsers,
    0
  );

  const highSeverity = incidents.filter(
    (incident) => incident.severity === 'High'
  ).length;

  const downloadReport = () => {
    if (!selectedIncident) return;

    const report = `
DEMONSTRATION INCIDENT REPORT
Incident ID: ${selectedIncident.id}
Title: ${selectedIncident.title}
Type: ${selectedIncident.type}
Severity: ${selectedIncident.severity}
Affected Users: ${selectedIncident.affectedUsers}
Exposed Fields: ${selectedIncident.exposedFields.join(', ')}
Status: ${selectedIncident.status}

Description:
${selectedIncident.description}

NOTE: This is a sample report, not a verified security incident.
    `;

    const blob = new Blob([report], {
      type: 'text/plain'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${selectedIncident.id}-demo-report.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Breach Monitoring
        </h1>

        <p className="text-slate-500 mt-2">
          Monitor suspicious access, data exposure and security incidents.
        </p>
      </div>

      {/* Preview Notice */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4">
        <Info className="text-blue-600 shrink-0" size={20} />

        <p className="text-sm text-blue-800">
          Demonstration mode: All incidents and affected-user
          counts are synthetic sample data. No real security
          events have been detected.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <AlertTriangle className="text-red-500" size={28} />

          <p className="text-slate-500 mt-3">
            Sample Incidents
          </p>

          <h2 className="text-3xl font-bold text-slate-800 mt-1">
            {incidents.length}
          </h2>
        </div>

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <Users className="text-blue-500" size={28} />

          <p className="text-slate-500 mt-3">
            Sample Affected Users
          </p>

          <h2 className="text-3xl font-bold text-slate-800 mt-1">
            {totalAffected}
          </h2>
        </div>

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <ShieldAlert className="text-orange-500" size={28} />

          <p className="text-slate-500 mt-3">
            High Severity Samples
          </p>

          <h2 className="text-3xl font-bold text-slate-800 mt-1">
            {highSeverity}
          </h2>
        </div>

      </div>

      {/* Incident List */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">

        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-slate-800">
            Security Incident Records
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Review sample suspicious activities and exposure details.
          </p>

          <div className="relative mt-5">
            <Search
              className="absolute left-3 top-3 text-slate-400"
              size={18}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search incidents..."
              className="w-full border rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-slate-50 text-slate-500 text-sm">
              <tr>
                <th className="p-4">Incident ID</th>
                <th className="p-4">Incident</th>
                <th className="p-4">Severity</th>
                <th className="p-4">Affected Users</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredIncidents.map((incident) => (
                <tr key={incident.id} className="border-t">

                  <td className="p-4 font-medium">
                    {incident.id}
                  </td>

                  <td className="p-4">
                    <p className="font-medium text-slate-800">
                      {incident.title}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {incident.type}
                    </p>
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        incident.severity === 'High'
                          ? 'bg-red-100 text-red-700'
                          : incident.severity === 'Medium'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {incident.severity}
                    </span>
                  </td>

                  <td className="p-4">
                    {incident.affectedUsers}
                  </td>

                  <td className="p-4 text-sm text-slate-600">
                    {incident.status}
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => setSelectedIncident(incident)}
                      className="text-cyan-700 font-medium hover:underline"
                    >
                      View Details
                    </button>
                  </td>

                </tr>
              ))}

              {filteredIncidents.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No matching sample incidents found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

      </div>

      {/* Incident Details */}
      {selectedIncident && (
        <div className="bg-white border rounded-xl p-6 shadow-sm">

          <div className="flex justify-between items-center gap-3">
            <h2 className="text-lg font-semibold text-slate-800">
              Incident Details
            </h2>

            <button
              onClick={() => setSelectedIncident(null)}
              className="text-slate-500 hover:text-red-600"
            >
              Close
            </button>
          </div>

          <h3 className="font-semibold text-xl mt-5">
            {selectedIncident.title}
          </h3>

          <p className="text-sm text-slate-500 mt-2">
            Incident ID: {selectedIncident.id}
          </p>

          <p className="text-slate-600 mt-4">
            {selectedIncident.description}
          </p>

          <div className="grid sm:grid-cols-2 gap-4 mt-5">

            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-sm text-slate-500">
                Affected Users
              </p>

              <h3 className="text-2xl font-bold mt-1">
                {selectedIncident.affectedUsers}
              </h3>
            </div>

            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-sm text-slate-500">
                Exposed Data Fields
              </p>

              <p className="font-medium mt-2">
                {selectedIncident.exposedFields.join(', ')}
              </p>
            </div>

          </div>

          <button
            onClick={downloadReport}
            className="mt-5 flex items-center gap-2 bg-cyan-600 text-white px-5 py-3 rounded-lg hover:bg-cyan-700"
          >
            <Download size={18} />
            Download Demo Incident Report
          </button>

        </div>
      )}

      {/* Report Information */}
      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <FileText className="text-cyan-600" size={24} />

          <h2 className="text-lg font-semibold text-slate-800">
            Incident Reporting
          </h2>
        </div>

        <p className="text-sm text-slate-500 mt-3">
          Plain-language alerts, affected-user notifications and
          structured regulatory incident report drafts will be
          generated after backend integration.
        </p>
      </div>

    </div>
  );
}

export default Breach;
