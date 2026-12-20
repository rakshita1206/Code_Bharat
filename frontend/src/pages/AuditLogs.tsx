
import { useState } from 'react';
import {
  Search,
  Download,
  ShieldCheck,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

const auditRecords = [
  {
    id: 'AUD-001',
    action: 'Consent Granted',
    user: 'user_101',
    purpose: 'Email Notifications',
    status: 'Success',
    timestamp: '2026-12-20 09:15:22',
    hash: 'a8f3c21d',
  },
  {
    id: 'AUD-002',
    action: 'Consent Withdrawn',
    user: 'user_102',
    purpose: 'Location Tracking',
    status: 'Success',
    timestamp: '2026-12-20 09:30:45',
    hash: 'b7e9d42a',
  },
  {
    id: 'AUD-003',
    action: 'Erasure Request Submitted',
    user: 'user_103',
    purpose: 'Personal Data Deletion',
    status: 'Pending',
    timestamp: '2026-12-20 10:05:10',
    hash: 'c4a1f83b',
  },
  {
    id: 'AUD-004',
    action: 'Data Access Recorded',
    user: 'user_104',
    purpose: 'Profile Information',
    status: 'Success',
    timestamp: '2026-12-20 10:45:32',
    hash: 'd9b6e21c',
  },
  {
    id: 'AUD-005',
    action: 'Breach Report Created',
    user: 'admin_01',
    purpose: 'Security Incident',
    status: 'Pending',
    timestamp: '2026-12-20 11:20:18',
    hash: 'e2c7a51f',
  },
];

function AuditLogs() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const filteredRecords = auditRecords.filter((record) => {
    const matchesSearch =
      record.id.toLowerCase().includes(search.toLowerCase()) ||
      record.action.toLowerCase().includes(search.toLowerCase()) ||
      record.user.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' || record.status === filter;

    return matchesSearch && matchesFilter;
  });

  const exportCSV = () => {
    const headers = [
      'ID',
      'Action',
      'User',
      'Purpose',
      'Status',
      'Timestamp',
      'Hash',
    ];

    const rows = filteredRecords.map((record) => [
      record.id,
      record.action,
      record.user,
      record.purpose,
      record.status,
      record.timestamp,
      record.hash,
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row.map((value) => `"${value}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'audit-logs.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Audit Logs
          </h1>
          <p className="text-slate-500 mt-2">
            Monitor and review privacy-related system activities.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between">
            <p className="text-slate-500">Total Audit Records</p>
            <FileText className="text-blue-600" />
          </div>
          <h2 className="text-3xl font-bold mt-3">
            {auditRecords.length}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between">
            <p className="text-slate-500">Successful Activities</p>
            <CheckCircle className="text-green-600" />
          </div>
          <h2 className="text-3xl font-bold mt-3">
            {auditRecords.filter((r) => r.status === 'Success').length}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between">
            <p className="text-slate-500">Pending Activities</p>
            <Clock className="text-orange-500" />
          </div>
          <h2 className="text-3xl font-bold mt-3">
            {auditRecords.filter((r) => r.status === 'Pending').length}
          </h2>
        </div>

      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">

        <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">

          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-3 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by ID, action or user..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-4 py-2"
          >
            <option value="All">All Status</option>
            <option value="Success">Success</option>
            <option value="Pending">Pending</option>
          </select>

        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-sm">
                <th className="py-4 pr-4">Record ID</th>
                <th className="py-4 pr-4">Action</th>
                <th className="py-4 pr-4">User</th>
                <th className="py-4 pr-4">Purpose</th>
                <th className="py-4 pr-4">Status</th>
                <th className="py-4 pr-4">Timestamp</th>
                <th className="py-4">Hash</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((record) => (
                <tr
                  key={record.id}
                  className="border-b border-slate-100 text-sm"
                >
                  <td className="py-4 pr-4 font-medium text-blue-600">
                    {record.id}
                  </td>
                  <td className="py-4 pr-4">{record.action}</td>
                  <td className="py-4 pr-4">{record.user}</td>
                  <td className="py-4 pr-4">{record.purpose}</td>
                  <td className="py-4 pr-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        record.status === 'Success'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {record.status}
                    </span>
                  </td>
                  <td className="py-4 pr-4 whitespace-nowrap">
                    {record.timestamp}
                  </td>
                  <td className="py-4 font-mono text-xs">
                    {record.hash}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

          {filteredRecords.length === 0 && (
            <p className="text-center text-slate-500 py-8">
              No audit records found.
            </p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <ShieldCheck className="text-green-600" size={24} />
          <h2 className="text-xl font-semibold text-slate-800">
            Audit Integrity Verification
          </h2>
        </div>

        <div className="flex items-start gap-3 bg-blue-50 p-4 rounded-lg">
          <AlertCircle className="text-blue-600 mt-1" size={20} />
          <div>
            <p className="font-medium text-blue-800">
              Demo verification
            </p>
            <p className="text-sm text-blue-700 mt-1">
              The hashes displayed above are synthetic sample values.
              Real hash-chain verification will be connected to the
              backend when its API is available.
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-400 text-center">
        Preview mode: This page uses sample audit records, not live system logs.
      </p>

    </div>
  );
}

export default AuditLogs;
